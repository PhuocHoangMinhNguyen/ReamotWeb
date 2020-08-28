import authReducer from './authReducer'
import medicineReducer from './medicineReducer'
import prescriptionReducer from './prescriptionReducer'
import { combineReducers } from 'redux'
import { firestoreReducer } from 'redux-firestore';
import { firebaseReducer } from 'react-redux-firebase';

const rootReducer = combineReducers({
    auth: authReducer,
    medicine: medicineReducer,
    prescription: prescriptionReducer,
    firestore: firestoreReducer,
    firebase: firebaseReducer,
});

export default rootReducer