export const createPrescription = (prescription) => {
    return (dispatch, getState, { getFirebase, getFirestore }) => {
        //make async call to database
        const firestore = getFirestore();
        const profile = getState().firebase.profile;
        const authorId = getState().firebase.auth.uid;
        firestore.collection('prescription').add({
            ...prescription,
            //authorFirstName: profile.firstName,
            //authorLastName: profile.lastName,
            //authorId: authorId,
            //createdAt: new Date()
        }).then(() => {
            dispatch({ type: 'CREATE_PRESCRIPTION', prescription });
        }).catch(err => {
            dispatch({ type: 'CREATE_PRESCRIPTION', err });
        })
    }
}