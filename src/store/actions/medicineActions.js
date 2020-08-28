export const createMedicine = (medicine) => {
    return (dispatch, getState, { getFirebase, getFirestore }) => {
        //make async call to database
        const firestore = getFirestore();
        firestore.collection('medicine').add({
            ...medicine,
        }).then(() => {
            dispatch({ type: 'CREATE_MEDICINE', medicine });
        }).catch(err => {
            dispatch({ type: 'CREATE_MEDICINE', err });
        })
    }
}