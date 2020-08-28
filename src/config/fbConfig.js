import firebase from "firebase/app";
import 'firebase/firestore'
import 'firebase/auth'

var firebaseConfig = {
  apiKey: "AIzaSyD2BW1LwTX6ZwZ_blIT4eHFTYgZ-OpAsqI",
  authDomain: "reamot-rn.firebaseapp.com",
  databaseURL: "https://reamot-rn.firebaseio.com",
  projectId: "reamot-rn",
  storageBucket: "reamot-rn.appspot.com",
  messagingSenderId: "898116005110",
  appId: "1:898116005110:web:ccf540c08522c2544810d7",
};
// Initialize Firebase
firebase.initializeApp(firebaseConfig);

export default firebase;
