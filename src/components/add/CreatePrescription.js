import React, { Component } from 'react'
import { connect } from 'react-redux'
import { createPrescription } from '../../store/actions/prescriptionActions'
import { Redirect } from 'react-router-dom'

class CreatePrescription extends Component {
    state = {
        name: '',
        patientEmail: '',
        number: '',
        times: '',
        type: '',
        note: '',
    }

    handleChange = e => {
        this.setState({
            [e.target.id]: e.target.value
        })
    }

    handleSubmit = e => {
        e.preventDefault()
        this.props.createPrescription(this.state)
        this.props.history.push('/');
    }

    render() {
        const { auth } = this.props;
        if (!auth.uid) return <Redirect to='/signin' />
        return (
            <div className="container">
                <form onSubmit={this.handleSubmit} className="white">
                    <h5 className="grey-text text-darken-3">Create New Prescription</h5>
                    <div className="input-field">
                        <label htmlFor="patientEmail">Patient Email</label>
                        <input type="email" id="patientEmail" onChange={this.handleChange} />
                    </div>
                    <div className="input-field">
                        <label htmlFor="name">Medicine Name</label>
                        <input type="text" id="name" onChange={this.handleChange} />
                    </div>
                    <div className="input-field">
                        <label htmlFor="number">Number</label>
                        <input type="text" id="number" onChange={this.handleChange} />
                    </div>
                    <div className="input-field">
                        <label htmlFor="times">Times</label>
                        <input type="text" id="times" onChange={this.handleChange} />
                    </div>
                    <div className="input-field">
                        <label htmlFor="type">Type</label>
                        <input type="text" id="type" onChange={this.handleChange} />
                    </div>
                    <div className="input-field">
                        <label htmlFor="note">Note</label>
                        <input type="text" id="note" onChange={this.handleChange} />
                    </div>
                    <div className="input-field">
                        <button className=" btn pink lighten-1 z-depth-0">Create</button>
                    </div>
                </form>
            </div>
        )
    }
}

const mapStateToProps = (state) => {
    return {
        auth: state.firebase.auth
    }
}

const mapDispatchToProps = (dispatch) => {
    return {
        createPrescription: (prescription) => dispatch(createPrescription(prescription))
    }
}

export default connect(mapStateToProps, mapDispatchToProps)(CreatePrescription)