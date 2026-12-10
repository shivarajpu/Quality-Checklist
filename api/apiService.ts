import { BASE_URL } from '@env'; // Aapki .env file se
import { store } from '../redux/store';
import { logoutSuccess } from '../redux/authSlice';
import { navigationRef } from '../App';

const DEFAULT_BASE_URL = "https://quality-api.apps.spacetotech.com/api/v1";

// Global logout function for 401 errors
export const handleUnauthorized = () => {
  console.log('🔴 401 Unauthorized - Logging out...');
  
  // Clear Redux state
  store.dispatch(logoutSuccess());
  
  // Navigate to Login screen
  if (navigationRef.isReady()) {
    navigationRef.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
  }
};

const getHeaders = (token?: string, isFormData = false) => {
    const headers: any = {
        Accept: 'application/json',
    };

    if (!isFormData) {
        headers['Content-Type'] = 'application/json';
    }

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    return headers;
};

export const getFullUrl = (endpoint: string): string => {
    const effectiveBase = BASE_URL && BASE_URL !== '' ? BASE_URL : DEFAULT_BASE_URL;
    const base = effectiveBase.endsWith('/') ? effectiveBase.slice(0, -1) : effectiveBase;
    const path = (endpoint || '').startsWith('/') ? endpoint : `/${endpoint}`;
    // Ensure no double slashes except for the protocol
    const url = `${base}${path}`.replace(/([^:]\/)\/+/g, "$1");
    return url;
};

export const apiService = {
    // GET Request
    get: async (endpoint: string, token?: string) => {
        try {
            const url = getFullUrl(endpoint);
            const response = await fetch(url, {
                method: 'GET',
                headers: getHeaders(token),
            });
            
            // Check for 401 Unauthorized
            if (response.status === 401) {
                handleUnauthorized();
                // throw new Error('Unauthorized - Please login again');
            }
            
            return await response.json();
        } catch (error) {
            throw error;
        }
    },

post: async (endpoint: string, body: any, token?: string, isFormData: boolean = false) => {
    try {
        const url = getFullUrl(endpoint);
        console.log("Requesting URL:", url); // Debugging ke liye URL check karein

        const response = await fetch(url, {
            method: 'POST',
            headers: getHeaders(token, isFormData),
            body: isFormData ? body : JSON.stringify(body),
        });

        // Check for 401 Unauthorized
        if (response.status === 401) {
            handleUnauthorized();
            // throw new Error('Unauthorized - Please login again');
        }

        // Pehle check karein ki response JSON hai ya nahi
        const contentType = response.headers.get("content-type");
        if (contentType && contentType.indexOf("application/json") !== -1) {
            const data = await response.json();
            
            if (!response.ok) {
                // Agar status 400-500 hai toh error throw karein message ke saath
                throw new Error(data.message || "Server Error");
            }
            return data;
        } else {
            // Agar HTML aa raha hai (Unexpected character < isi wajah se aata hai)
            const textError = await response.text();
            console.log("Server returned non-JSON:", textError);
            throw new Error("Server configuration error (Non-JSON response)");
        }
    } catch (error) {
        throw error;
    }
},

    // PUT/PATCH Request (Update ke liye)
    update: async (endpoint: string, body: any, token?: string, method: 'PUT' | 'PATCH' = 'PUT') => {
        try {
            const url = getFullUrl(endpoint);
            const response = await fetch(url, {
                method: method,
                headers: getHeaders(token),
                body: JSON.stringify(body),
            });
            
            // Check for 401 Unauthorized
            if (response.status === 401) {
                handleUnauthorized();
                // throw new Error('Unauthorized - Please login again');
            }
            
            return await response.json();
        } catch (error) {
            throw error;
        }
    },

    // DELETE Request
    delete: async (endpoint: string, token?: string) => {
        try {
            const url = getFullUrl(endpoint);
            const response = await fetch(url, {
                method: 'DELETE',
                headers: getHeaders(token),
            });
            
            // Check for 401 Unauthorized
            if (response.status === 401) {
                handleUnauthorized();
                // throw new Error('Unauthorized - Please login again');
            }
            
            return await response.json();
        } catch (error) {
            throw error;
        }
    }
};