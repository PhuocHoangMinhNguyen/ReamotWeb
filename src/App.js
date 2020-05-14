import React, { useState } from "react";
import { storage } from "./firebase/firebase";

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
      console.error("not an image, the image file is a " + typeof(imageAsFile));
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
            setImageAsUrl((prevObject) => ({
              ...prevObject,
              imgUrl: fireBaseUrl,
            }));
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
      <img src={imageAsUrl.imgUrl} alt="" />
    </div>
  );
}

export default App;
