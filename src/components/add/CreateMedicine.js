import React, { Component } from 'react'
import { connect } from 'react-redux'
import { createMedicine } from '../../store/actions/medicineActions'
import { Redirect } from 'react-router-dom'

class CreateMedicine extends Component {
    state = {
        name: '',
        description: '',
        barcode: '',
    }

    handleChange = e => {
        this.setState({
            [e.target.id]: e.target.value
        })
    }

    handleSubmit = e => {
        e.preventDefault()
        this.props.createMedicine(this.state)
        this.props.history.push('/');
    }

    render() {
        const { auth } = this.props;
        if (!auth.uid) return <Redirect to='/signin' />
        return (
            <div className="container">
                <form onSubmit={this.handleSubmit} className="white">
                    <h5 className="grey-text text-darken-3">Create New Medicine</h5>
                    <div className="input-field">
                        <label htmlFor="name">Medicine Name</label>
                        <input type="text" id="name" onChange={this.handleChange} />
                    </div>
                    <div className="input-field">
                        <label htmlFor="description">Description</label>
                        <textarea id="description"
                            className="materialize-textarea"
                            onChange={this.handleChange}></textarea>
                    </div>
                    <div className="input-field">
                        <label htmlFor="barcode">Barcode</label>
                        <input type="text" id="barcode" onChange={this.handleChange} />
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
        createMedicine: (medicine) => dispatch(createMedicine(medicine))
    }
}

export default connect(mapStateToProps, mapDispatchToProps)(CreateMedicine)