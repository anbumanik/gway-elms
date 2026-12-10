import { all, fork } from 'redux-saga/effects';
import { watchAuthSaga } from './authSaga';
import { watchDashboardSaga } from './dashboardSaga';
import { watchDepartmentSaga } from './departmentSaga';
import { watchEmployeeSaga } from './employeeSaga';
import { watchLeaveRequestSaga } from './leaveRequestSaga';
import { watchLeaveTypeSaga } from './leaveTypeSaga';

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
