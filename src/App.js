import React, { useState } from "react";
import firebase from "./firebase/firebase";
require ("firebase/storage")
require ("firebase/firestore")

const storage = firebase.storage();

function App() {
  const allInputs = { imgUrl: "" };
  const [imageAsFile, setImageAsFile] = useState("");
  const [imageAsUrl, setImageAsUrl] = useState(allInputs);

  console.log(imageAsFile);
  const handleImageAsFile = (e) => {
    const image = e.target.files[0];
    setImageAsFile((imageFile) => image);
  };

  const handleFireBaseUpload = (e) => {
    e.preventDefault();
    console.log("start of upload");
    if (imageAsFile === "") {
      console.error("not an image, the image file is a " + typeof imageAsFile);
    }
    const uploadTask = storage
      .ref("/images/" + imageAsFile.name)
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
          .ref("images")
          .child(imageAsFile.name)
          .getDownloadURL()
          .then((fireBaseUrl) => {
            firebase
              .firestore()
              .collection("medicine")
              .add({ imageAsUrl: fireBaseUrl })
              .then(() => setImageAsUrl(""));
          });
      }
    );
  };

  return (
    <div className="App">
      <form>
        <input type="file" onChange={handleImageAsFile} />
        <button onClick={handleFireBaseUpload}>upload to firebase</button>
      </form>
    </div>
  );
}

export default App;
