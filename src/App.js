import React, { useState } from "react";
import firebase from "./firebase/firebase";
require("firebase/storage");
require("firebase/firestore");

const storage = firebase.storage();

function App() {
  const allInputs = { imgUrl: "" };
  const [imageAsFile, setImageAsFile] = useState("");
  const [imageAsUrl, setImageAsUrl] = useState(allInputs);
  const [medicineName, setMedicineName] = useState("")
  const [description, setDescription] = useState("")
  const [patientEmail, setPatientEmail] = useState("")

  console.log(imageAsFile);
  const handleImageAsFile = (e) => {
    const image = e.target.files[0];
    setImageAsFile((imageFile) => image);
  };

  const updateName = (e) => {
    setMedicineName(e.target.value)
  }

  const updateDescription = (e) => {
    setDescription(e.target.value)
  }

  const updatePatientName = (e) => {
    setPatientEmail(e.target.value)
  }

  const handleFireBaseUpload = (e) => {
    e.preventDefault();
    console.log("start of upload");
    if (imageAsFile === "") {
      console.error("not an image, the image file is a " + typeof imageAsFile);
    }
    const uploadTask = storage
      .ref("/medicines/" + imageAsFile.name)
      .put(imageAsFile);
    uploadTask.on(
      "state_changed",
      (snapShot) => {
        console.log(snapShot);
      },
      (err) => {
        console.log(err);
      },
      () => {
        storage
          .ref("medicines")
          .child(imageAsFile.name)
          .getDownloadURL()
          .then((fireBaseUrl) => {
            firebase
              .firestore()
              .collection("medicine")
              .add({
                name: medicineName,
                description: description,
                image: fireBaseUrl,
                patientEmail: patientEmail
              }).then(() => setImageAsUrl(""));
          });
      }
    );
  };

  return (
    <div className="App">
      <form>
        <input type="text" name="medicine" placeholder="Medicine name" onChange={updateName} value={medicineName} />
        <input type="text" name="description" placeholder="Description" onChange={updateDescription} value={description}/>
        <input type="email" name="patientEmail" placeholder="Patient Email" onChange={updatePatientName} value={patientEmail}/>
        <input type="file" onChange={handleImageAsFile} />
        <button onClick={handleFireBaseUpload}>upload to firebase</button>
      </form>
    </div>
  );
}

export default App;
