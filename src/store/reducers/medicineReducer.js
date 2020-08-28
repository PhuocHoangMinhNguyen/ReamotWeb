const initState = {
    medicines: [
        { id: '1', title: 'help me find peach', content: 'blah blah blah' },
        { id: '2', title: 'collect all the stars', content: 'blah blah blah' },
        { id: '3', title: 'egg hunt with yoshi', content: 'blah blah blah' },
    ]
}

const medicineReducer = (state = initState, action) => {
    switch (action.type) {
        case 'CREATE_MEDICINE':
            console.log('created medicine', action.medicine)
            return state;
        case 'CREATE_MEDICINE_ERROR':
            console.log('created medicine error', action.err)
            return state;
        default:
            return state;
    }
}

export default medicineReducer