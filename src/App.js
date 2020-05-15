import React, { useState } from "react";
import firebase from "./firebase/firebase";
require("firebase/storage");
require("firebase/firestore");

const storage = firebase.storage();

function App() {
  const allInputs = { imgUrl: "" };

  // Medicine
  const [medicineName, setMedicineName] = useState("")
  const [description, setDescription] = useState("")
  const [patientEmail, setPatientEmail] = useState("")
  const [imageMedicineAsFile, setImageMedicineAsFile] = useState("");
  const [imageMedicineAsUrl, setImageMedicineAsUrl] = useState(allInputs);

  const handleMedicineImageAsFile = (e) => {
    const image = e.target.files[0];
    setImageMedicineAsFile((imageFile) => image);
  };

  const updateName = (e) => {
    setMedicineName(e.target.value)
  }

  const updateDescription = (e) => {
    setDescription(e.target.value)
  }

  const updatePatientEmail = (e) => {
    setPatientEmail(e.target.value)
  }

  const handleFireBaseUploadMedicine = (e) => {
    e.preventDefault();
    console.log("start of upload");
    if (imageMedicineAsFile === "") {
      console.error("not an image, the image file is a " + typeof imageMedicineAsFile);
    }
    const uploadTask = storage
      .ref("/medicines/" + imageMedicineAsFile.name)
      .put(imageMedicineAsFile);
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
          .child(imageMedicineAsFile.name)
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
              }).then(() => setImageMedicineAsUrl(""));
          });
      }
    );
  };

  // Doctor
  const [doctorName, setDoctorName] = useState('')
  const [doctorEmail, setDoctorEmail] = useState('')
  const [imageDoctorAsFile, setImageDoctorAsFile] = useState("");
  const [imageDoctorAsUrl, setImageDoctorAsUrl] = useState(allInputs);

  const handleDoctorImageAsFile = (e) => {
    const image = e.target.files[0];
    setImageDoctorAsFile((imageFile) => image);
  };

  const updateDoctorName = (e) => {
    setDoctorName(e.target.value)
  }

  const updateDoctorEmail = (e) => {
    setDoctorEmail(e.target.value)
  }

  const handleFireBaseUploadDoctor = (e) => {
    e.preventDefault();
    console.log("start of upload");
    if (imageDoctorAsFile === "") {
      console.error("not an image, the image file is a " + typeof imageDoctorAsFile);
    }
    const uploadTask = storage
      .ref("/doctors/" + imageDoctorAsFile.name)
      .put(imageDoctorAsFile);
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
          .ref("doctors")
          .child(imageDoctorAsFile.name)
          .getDownloadURL()
          .then((fireBaseUrl) => {
            firebase
              .firestore()
              .collection("doctor")
              .add({
                name: doctorName,
                doctorEmail: doctorEmail,
                avatar: fireBaseUrl
              }).then(() => setImageDoctorAsUrl(""));
          });
      }
    );
  };

  // Phamarcist
  const [phamarcistName, setPhamarcistName] = useState('')
  const [phamarcistEmail, setPhamarcistEmail] = useState('')
  const [imagePhamarcistAsFile, setImagePhamarcistAsFile] = useState("");
  const [imagePhamarcistAsUrl, setImagePhamarcistAsUrl] = useState(allInputs);

  const handlePhamarcistImageAsFile = (e) => {
    const image = e.target.files[0];
    setImagePhamarcistAsFile((imageFile) => image);
  };

  const updatePhamarcistName = (e) => {
    setPhamarcistName(e.target.value)
  }

  const updatePhamarcistEmail = (e) => {
    setPhamarcistEmail(e.target.value)
  }

  const handleFireBaseUploadPhamarcist = (e) => {
    e.preventDefault();
    console.log("start of upload");
    if (imagePhamarcistAsFile === "") {
      console.error("not an image, the image file is a " + typeof imagePhamarcistAsFile);
    }
    const uploadTask = storage
      .ref("/phamarcists/" + imagePhamarcistAsFile.name)
      .put(imagePhamarcistAsFile);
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
          .ref("phamarcists")
          .child(imagePhamarcistAsFile.name)
          .getDownloadURL()
          .then((fireBaseUrl) => {
            firebase
              .firestore()
              .collection("phamarcist")
              .add({
                name: phamarcistName,
                phamarcistEmail: phamarcistEmail,
                avatar: fireBaseUrl
              }).then(() => setImagePhamarcistAsUrl(""));
          });
      }
    );
  };

  return (
    <div className="App">
      <form>
        <input type="text" name="medicine" placeholder="Medicine name" onChange={updateName} value={medicineName} />
        <input type="text" name="description" placeholder="Description" onChange={updateDescription} value={description}/>
        <input type="email" name="patientEmail" placeholder="Patient Email" onChange={updatePatientEmail} value={patientEmail}/>
        <input type="file" onChange={handleMedicineImageAsFile} />
        <button onClick={handleFireBaseUploadMedicine}>Upload Medicine</button>
      </form>
      <form>
        <input type="text" name="doctorFullName" placeholder="Doctor Fullname" onChange={updateDoctorName} value={doctorName} />
        <input type="email" name="doctorEmail" placeholder="Doctor Email" onChange={updateDoctorEmail} value={doctorEmail}/>
        <input type="file" onChange={handleDoctorImageAsFile} />
        <button onClick={handleFireBaseUploadDoctor}>Upload Doctor</button>
      </form>
      <form>
        <input type="text" name="phamarcistFullName" placeholder="Phamarcist Fullname" onChange={updatePhamarcistName} value={phamarcistName} />
        <input type="email" name="phamarcistEmail" placeholder="Phamarcist Email" onChange={updatePhamarcistEmail} value={phamarcistEmail}/>
        <input type="file" onChange={handlePhamarcistImageAsFile} />
        <button onClick={handleFireBaseUploadPhamarcist}>Upload Phamarcist</button>
      </form>
    </div>
  );
}

export default App;
