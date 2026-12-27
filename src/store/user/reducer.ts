import { createReducer } from '@reduxjs/toolkit';
import { AuthorizationStatus } from '../../consts';
import type { User } from '../../types';
import { requireAuthorization, setUser } from '../action';

type UserState = {
  authorizationStatus: AuthorizationStatus;
  user: User | null;
};

const INITIAL_STATE: UserState = {
  authorizationStatus: AuthorizationStatus.Unknown,
  user: null,
};

export const userReducer = createReducer(INITIAL_STATE, (builder) => {
  builder
    .addCase(requireAuthorization, (state, action) => {
      state.authorizationStatus = action.payload;
      if (action.payload !== AuthorizationStatus.Auth) {
        state.user = null;
      }
    })
    .addCase(setUser, (state, action) => {
      state.user = action.payload;
    });
});
