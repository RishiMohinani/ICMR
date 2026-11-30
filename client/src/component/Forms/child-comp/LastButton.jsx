import React, { useState } from "react";
import { Link } from "react-router-dom";
import PopUp from "./PopUp.jsx";

function LastButton({ prev, formName, formData, MainForm, validateForm }) {
  const [popUp, setPopUp] = useState(false);
  const [ifAmbulance, setIfAmbulance] = useState(false);
  console.log(formData);

  const handleSubmit = () => {
     // Validate the form before proceeding
     if (validateForm && !validateForm()) {
      return;
  }
    var CompleteForm = localStorage.getItem("CompleteForm");

    if (CompleteForm) {
      CompleteForm = JSON.parse(CompleteForm);
      const data = { ...CompleteForm, ...formData };
      localStorage.setItem("CompleteForm", JSON.stringify(data));
    } else {
      localStorage.setItem("CompleteForm", JSON.stringify(formData));
    }
    localStorage.setItem(formName, JSON.stringify(formData));

    // Which answer says an ambulance form follows this facility form.
    const ambulanceField = { "HFAT-1": "B14", "HFAT-2": "H2B9", "HFAT-3": "H3B9" }[MainForm];
    if (ambulanceField) {
      const completeform = JSON.parse(localStorage.getItem("CompleteForm"));
      setPopUp(true);
      setIfAmbulance(completeform?.[ambulanceField] === "Yes");
    }

    if (MainForm == "AMBULANCE") {
      setPopUp(true);
    }
  };

  return (
    <>
      <div className="buttons">
        {MainForm !== "AMBULANCE" && (
          <button className="prevbtn">
            <Link to={prev}>Previous</Link>
          </button>
        )}
        <button
          onClick={handleSubmit}
          style={{ cursor: "pointer" }}
          className="nextbtn"
        >
          Submit
        </button>
        {popUp && (
          <PopUp
            ifAmbulance={ifAmbulance}
            setPopUp={setPopUp}
            MainForm={MainForm}
          />
        )}
      </div>
    </>
  );
}

export default LastButton;
