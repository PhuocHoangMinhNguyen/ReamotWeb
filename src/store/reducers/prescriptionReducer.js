const initState = {
    prescriptions: [
        { id: '1', title: 'help me find peach', content: 'blah blah blah' },
        { id: '2', title: 'collect all the stars', content: 'blah blah blah' },
        { id: '3', title: 'egg hunt with yoshi', content: 'blah blah blah' },
    ]
}

const prescriptionReducer = (state = initState, action) => {
    switch (action.type) {
        case 'CREATE_PRESCRIPTION':
            console.log('created prescription', action.prescription)
            return state;
        case 'CREATE_PRESCRIPTION_ERROR':
            console.log('created prescription error', action.err)
            return state;
        default:
            return state;
    }
}

export default prescriptionReducer