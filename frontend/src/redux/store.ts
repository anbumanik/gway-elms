import { configureStore } from '@reduxjs/toolkit';
import createSagaMiddleware from 'redux-saga';

import authReducer from './authSlice';
import dashboardReducer from './dashboardSlice';
import departmentReducer from './departmentSlice';
import employeeReducer from './employeeSlice';
import leaveRequestReducer from './leaveRequestSlice';
import leaveTypeReducer from './leaveTypeSlice';
import rootSaga from '../sagas/rootSaga';

const sagaMiddleware = createSagaMiddleware();

const store = configureStore({
  reducer: {
    auth: authReducer,
    dashboard: dashboardReducer,
    employees: employeeReducer,
    departments: departmentReducer,
    leaveTypes: leaveTypeReducer,
    leaveRequests: leaveRequestReducer,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      thunk: false,
      serializableCheck: false,
    }).concat(sagaMiddleware),
});

sagaMiddleware.run(rootSaga);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
