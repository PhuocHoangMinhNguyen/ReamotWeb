export const createMedicine = (medicine) => {
    return (dispatch, getState, { getFirebase, getFirestore }) => {
        //make async call to database
        const firestore = getFirestore();
        //const profile = getState().firebase.profile;
        //const authorId = getState().firebase.auth.uid;
        firestore.collection('medicine').add({
            ...medicine,
            //authorFirstName: profile.firstName,
            //authorLastName: profile.lastName,
            //authorId: authorId,
            //createdAt: new Date()
        }).then(() => {
            dispatch({ type: 'CREATE_MEDICINE', medicine });
        }).catch(err => {
            dispatch({ type: 'CREATE_MEDICINE', err });
        })
    }
}