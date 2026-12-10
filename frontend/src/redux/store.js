import { configureStore } from '@reduxjs/toolkit';
import createSagaMiddleware from 'redux-saga';

import authReducer from './authSlice';
import dashboardReducer from './dashboardSlice';
import employeeReducer from './employeeSlice';
import departmentReducer from './departmentSlice';
import leaveTypeReducer from './leaveTypeSlice';
import leaveRequestReducer from './leaveRequestSlice';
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

export default store;
