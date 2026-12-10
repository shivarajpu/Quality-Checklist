import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface AuthState {
  token: string | null;
  role: 'Requester' | 'Approver' | 'Admin' | null;
  name: string | null;
  email: string | null;
  id :string | null
}

const initialState: AuthState = {
  token: null,
  role: null,
  name: null,
  email: null,
  id :null
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // लॉगिन होने पर डेटा सेट करने के लिए
    loginSuccess: (state, action: PayloadAction<AuthState>) => {
      state.token = action.payload.token;
      state.role = action.payload.role;
      state.name = action.payload.name;
      state.email = action.payload.email;
      state.id = action.payload.id
    },
    // लॉगआउट करने पर डेटा क्लियर करने के लिए
    logoutSuccess: (state) => {
      state.token = null;
      state.role = null;
      state.name = null;
      state.email = null;
      state.id = null
    },
  },
});

export const { loginSuccess, logoutSuccess } = authSlice.actions;
export default authSlice.reducer;