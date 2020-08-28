import React from 'react'
import { Route, Switch, BrowserRouter } from 'react-router-dom'
import Navigation from './components/layout/Navigation'
import SignIn from './components/auth/SignIn'
import DoctorSignUp from './components/auth/DoctorSignUp'
import PharmacistSignUp from './components/auth/PharmacistSignUp'
import CreateMedicine from './components/add/CreateMedicine'
import CreatePrescription from './components/add/CreatePrescription'

class App extends React.Component {
  render() {
    return (
      <BrowserRouter>
        <div className="App">
          <Navigation />
          <Switch>
            <Route exact path="/" component={CreatePrescription} />
            <Route path="/medicine" component={CreateMedicine} />
            <Route path="/signin" component={SignIn} />
            <Route path="/signup/doctor" component={DoctorSignUp} />
            <Route path="/signup/pharmacist" component={PharmacistSignUp} />
          </Switch>
        </div>
      </BrowserRouter>
    )
  }
}

export default App;