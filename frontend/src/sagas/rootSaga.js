import { all, fork } from 'redux-saga/effects';
import { watchAuthSaga } from './authSaga';
import { watchDashboardSaga } from './dashboardSaga';
import { watchEmployeeSaga } from './employeeSaga';
import { watchDepartmentSaga } from './departmentSaga';
import { watchLeaveTypeSaga } from './leaveTypeSaga';
import { watchLeaveRequestSaga } from './leaveRequestSaga';

export default function* rootSaga() {
  yield all([
    fork(watchAuthSaga),
    fork(watchDashboardSaga),
    fork(watchEmployeeSaga),
    fork(watchDepartmentSaga),
    fork(watchLeaveTypeSaga),
    fork(watchLeaveRequestSaga),
  ]);
}
