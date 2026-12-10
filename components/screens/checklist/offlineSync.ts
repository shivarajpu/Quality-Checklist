import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiService } from '../../../api/apiService';
import { Platform } from 'react-native';
const QUEUE_STORAGE_KEY = '@checklist_sync_queue';

export interface SyncQueueItem {
    id: string; // Unique Request Identifier
    checklistId: string;
    type: 'Draft' | 'Submit';
    payload: any;
    status: 'Pending' | 'Synced' | 'ValidationFailed' | 'SyncFailed';
    errorMessage?: string;
    validationErrors?: any;
    timestamp: number;
}

let syncPromise: Promise<{ successCount: number; failedItems: SyncQueueItem[] }> | null = null;

const uploadFileToServer = async (fileAsset: any, token: string): Promise<string> => {
    const formData = new FormData();
    const uri = Platform.OS === 'android' ? fileAsset.uri : fileAsset.uri.replace('file://', '');

    formData.append('file', {
        uri: uri,
        type: fileAsset.type || 'application/octet-stream',
        name: fileAsset.name || fileAsset.fileName || `upload_${Date.now()}`,
    } as any);

    console.log("OfflineSync: Uploading file:", {
        uri: uri,
        type: fileAsset.type,
        name: fileAsset.name || fileAsset.fileName,
    });

    const response = await apiService.post(
        '/requester/upload-evidence',
        formData,
        token,
        true // isFormData = true
    );

    if (response?.success && response?.data?.url) {
        return response.data.url;
    }
    throw new Error(response?.message || 'Upload failed during sync');
};

export const offlineSync = {
    /**
     * Adds a request to the offline queue.
     * Prevents duplicate API calls by replacing older pending requests for the same checklist.
     */
    async addToQueue(checklistId: string, type: 'Draft' | 'Submit', payload: any): Promise<string> {
        const queue = await this.getQueue();
        const requestId = `${checklistId}_${Date.now()}`;
        
        const newItem: SyncQueueItem = {
            id: requestId,
            checklistId,
            type,
            payload,
            status: 'Pending',
            timestamp: Date.now(),
        };

        // When adding a new action, we remove any previous pending 'Draft' for this checklist.
        // We do NOT remove previous 'Submit' items to allow multiple distinct records 
        // to be queued (essential for "Fill Again" functionality).
        const filteredQueue = queue.filter(item => !(item.checklistId === checklistId && item.type === 'Draft'));

        const updatedQueue = [...filteredQueue, newItem];
        await AsyncStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(updatedQueue));
        return requestId;
    },

    /**
     * Retrieves the current queue from local storage.
     */
    async getQueue(): Promise<SyncQueueItem[]> {
        try {
            const data = await AsyncStorage.getItem(QUEUE_STORAGE_KEY);
            if (!data) return [];
            const parsed = JSON.parse(data);
            // Ensure we always return an array to prevent crashes in components
            return Array.isArray(parsed) ? parsed : [];
        } catch (error) {
            console.error('Error parsing offline queue JSON:', error);
            // If corrupted, it's safer to return empty than to crash the app
            return [];
        }
    },

    /**
     * Processes the queue when connectivity is restored.
     * Handles sequential execution and processes backend validation errors.
     */
    processSync(token: string): Promise<{ successCount: number; failedItems: SyncQueueItem[] }> {
        if (syncPromise) return syncPromise;

        syncPromise = (async () => {
            let queue = await this.getQueue();
            const pendingItems = queue.filter(item => item.status === 'Pending' || item.status === 'SyncFailed');
            let successCount = 0;

            try {
                for (const item of pendingItems) {
                    try {
                        let payloadToSend = { ...item.payload };

                        // Step 1: Upload any local files first
                        if (payloadToSend.filesToUpload && payloadToSend.filesToUpload.length > 0) {
                            console.log(`OfflineSync: Found ${payloadToSend.filesToUpload.length} files to upload for item ${item.id}`);
                            const uploadedUrls: { [key: string]: string } = {};

                            for (const fileToUpload of payloadToSend.filesToUpload) {
                                const localUri = fileToUpload.file.uri;
                                const remoteUrl = await uploadFileToServer(fileToUpload.file, token);
                                uploadedUrls[localUri] = remoteUrl;
                                console.log(`OfflineSync: Uploaded ${localUri} to ${remoteUrl}`);
                            }

                            // Step 2: Replace local URIs in answers with remote URLs
                            payloadToSend.answers = payloadToSend.answers.map((ans: any) => {
                                if (ans.answer && uploadedUrls[ans.answer]) {
                                    ans.answer = uploadedUrls[ans.answer];
                                }
                                if (ans.evidence && uploadedUrls[ans.evidence]) {
                                    ans.evidence = uploadedUrls[ans.evidence];
                                }
                                return ans;
                            });

                            // Clean up the payload
                            delete payloadToSend.filesToUpload;
                        }

                        // Step 3: Set correct status for submission
                        if (item.type === 'Submit') {
                            payloadToSend.status = 'Pending';
                        }

                        console.log(`OfflineSync: Submitting final payload for item ${item.id}`, JSON.stringify(payloadToSend, null, 2));

                        // Call the submission API for both Drafts and Submits (distinguished by the status field)
                        const response = await apiService.post('/requester/checklist-submit', payloadToSend, token);
                        
                        if (response.success) {
                            // Remove successfully synced items from storage
                            queue = queue.filter(q => q.id !== item.id);
                            successCount++;
                        } else {
                            const index = queue.findIndex(q => q.id === item.id);
                            if (index !== -1) {
                                if (response.code === 422 || response.message?.toLowerCase().includes('validation')) {
                                    queue[index].status = 'ValidationFailed';
                                    queue[index].errorMessage = response.message;
                                    queue[index].validationErrors = response.errors;
                                } else {
                                    queue[index].status = 'SyncFailed';
                                    queue[index].errorMessage = response.message || 'Server Error';
                                }
                            }
                        }
                    } catch (error: any) {
                        const index = queue.findIndex(q => q.id === item.id);
                        console.error(`OfflineSync: CRITICAL FAILURE for item ${item.id}`, error);
                        if (index !== -1) {
                            queue[index].status = 'SyncFailed';
                            queue[index].errorMessage = error.message;
                        }
                    }
                }

                await AsyncStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(queue));
                return { 
                    successCount, 
                    failedItems: queue.filter(i => i.status === 'ValidationFailed') 
                };
            } finally {
                syncPromise = null;
            }
        })();

        return syncPromise;
    },

    /**
     * Gets the latest offline state/error for a specific checklist to show in the UI.
     */
    async getChecklistOfflineState(checklistId: string): Promise<SyncQueueItem | undefined> {
        const queue = await this.getQueue();
        return [...queue].reverse().find(item => item.checklistId === checklistId);
    },

    /**
     * Clears a specific item from the queue (e.g., when a user resubmits after fixing errors).
     */
    async removeFromQueue(requestId: string) {
        const queue = await this.getQueue();
        const filtered = queue.filter(item => item.id !== requestId);
        await AsyncStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(filtered));
    }
};