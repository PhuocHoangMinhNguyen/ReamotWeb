export const createPrescription = (prescription) => {
    return (dispatch, getState, { getFirebase, getFirestore }) => {
        //make async call to database
        const firestore = getFirestore();
        firestore.collection('prescription').add({
            ...prescription,
        }).then(() => {
            dispatch({ type: 'CREATE_PRESCRIPTION', prescription });
        }).catch(err => {
            dispatch({ type: 'CREATE_PRESCRIPTION', err });
        })
    }
}