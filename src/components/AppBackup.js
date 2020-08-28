import React, { useState } from "react";
import firebase from "../config/fbConfig";
require("firebase/storage");
require("firebase/firestore");

const storage = firebase.storage();

function App() {
    const allInputs = { imgUrl: "" };

    // Medicine
    const [medicineName, setMedicineName] = useState("")
    const [description, setDescription] = useState("")
    const [barcode, setBarcode] = useState("")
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

    const updateBarcode = (e) => {
        setBarcode(e.target.value)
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
                                barcode: barcode
                            }).then(() => setImageMedicineAsUrl(""));
                    });
            }
        );
    };

    // Prescription
    const [prescriptionMedicineName, setPrescriptionMedicineName] = useState("")
    const [prescriptionPatientEmail, setPrescriptionPatientEmail] = useState("")
    const [times, setTimes] = useState(0)
    const [number, setNumber] = useState(0)
    const [note, setNote] = useState("")
    const [type, setType] = useState("")

    const updatePrescriptionName = (e) => {
        setPrescriptionMedicineName(e.target.value)
    }

    const updateTimes = (e) => {
        setTimes(e.target.value)
    }

    const updateNumber = (e) => {
        setNumber(e.target.value)
    }

    const updateNote = (e) => {
        setNote(e.target.value)
    }

    const updatePrescriptionPatientEmail = (e) => {
        setPrescriptionPatientEmail(e.target.value)
    }

    const updateType = (e) => {
        setType(e.target.value)
    }

    const handleFireBaseUploadPrescription = (e) => {
        e.preventDefault();
        let found = null
        firebase.firestore().collection("prescription")
            .onSnapshot((querySnapshot) => {
                querySnapshot.forEach((documentSnapshot) => {
                    if (documentSnapshot.data().name === prescriptionMedicineName
                        && documentSnapshot.data().patientEmail === prescriptionPatientEmail) {
                        found = documentSnapshot.id
                        console.log(found)
                    }
                })
                if (found !== null) {
                    firebase.firestore().collection("prescription").doc(found).update({
                        times: times,
                        number: number,
                        note: note,
                        type: type
                    });
                } else {
                    firebase.firestore().collection("prescription").add({
                        name: prescriptionMedicineName,
                        times: times,
                        number: number,
                        note: note,
                        type: type,
                        patientEmail: prescriptionPatientEmail
                    });
                }
            })
    };

    const styles = {
        button: {
            width: 150
        },
        text: {
            width: 130
        },
        file: {
            width: 200
        }
    };

    return (
        <div className="App">
            <form>
                <input style={styles.text} type="text" name="medicine" placeholder="Medicine name" onChange={updateName} value={medicineName} />
                <input style={styles.text} type="text" name="description" placeholder="Description" onChange={updateDescription} value={description} />
                <input style={styles.file} type="file" onChange={handleMedicineImageAsFile} />
                <input style={styles.text} type="text" name="barcode" placeholder="Barcode Value" onChange={updateBarcode} value={barcode} />
                <button style={styles.button} onClick={handleFireBaseUploadMedicine}>Upload Medicine</button>
            </form>
            <form>
                <input style={styles.text} type="text" name="medicine" placeholder="Medicine name" onChange={updatePrescriptionName} value={prescriptionMedicineName} />
                <input style={styles.text} type="text" name="type" placeholder="Type" onChange={updateType} value={type} />
                <input style={styles.text} type="number" name="number" placeholder="Number" onChange={updateNumber} value={number} />
                <input style={styles.text} type="number" name="times" placeholder="Times" onChange={updateTimes} value={times} />
                <input style={styles.text} type="text" name="note" placeholder="Note" onChange={updateNote} value={note} />
                <input style={styles.text} type="email" name="patientEmail" placeholder="Patient Email" onChange={updatePrescriptionPatientEmail} value={prescriptionPatientEmail} />
                <button style={styles.button} onClick={handleFireBaseUploadPrescription}>Upload Prescription</button>
            </form>
        </div>
    );
}

export default App;
