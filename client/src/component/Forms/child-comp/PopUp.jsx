import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { OnSubmitForm, OnAMBSubmitForm } from "../../../utils/OnSubmitForm";

// localStorage keys holding each form's tables.
const FORM_TABLES = {
  "HFAT-1": ["C1", "E1", "E2", "I2"],
  "HFAT-2": ["H2C1", "H2E1", "H2E2", "H2I3"],
  "HFAT-3": ["H3C1", "H3E1", "H3E2", "H3I3"],
  AMBULANCE: ["AMB16", "AMB17"],
};

function PopUp({ ifAmbulance, setPopUp, MainForm }) {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    const tables = FORM_TABLES[MainForm];
    if (!tables) return;
    setSubmitting(true);
    setError("");

    const completeform = localStorage.getItem("CompleteForm");
    const tableData = tables.map((key) => localStorage.getItem(key));
    const result =
      MainForm === "AMBULANCE"
        ? await OnAMBSubmitForm(completeform, ...tableData, MainForm)
        : await OnSubmitForm(completeform, ...tableData, MainForm);

    setSubmitting(false);
    if (!result.ok) {
      // Keep the answers saved so nothing is lost; the user can try again.
      setError(result.error);
      return;
    }

    // Saved: clear this form's answers, keeping the login token and, when the
    // ambulance form comes next, the code that links it to this facility form.
    const keep = new Set(["token", ...(ifAmbulance ? ["Unique Code"] : [])]);
    for (const key of Object.keys(localStorage)) {
      if (!keep.has(key)) localStorage.removeItem(key);
    }
    navigate(ifAmbulance ? "/facilityinformation" : "/");
  };

  return (
    <>
      <div id="blur-background"></div>
      <div className="popup scale-in-top">
        <h3 className="popuph3">Form</h3>
        <h3>Confirmation Message</h3>
        <p style={{ margin: "0" }}>
          {submitting ? "Submitting your response..." : "Are you sure you want to submit this form?"}
        </p>
        {error && <p style={{ margin: "0.5em 0 0", color: "#b42318" }}>{error}</p>}
        {ifAmbulance && !error && (
          <span style={{ fontSize: "1.2vw" }}>
            You will be redirected to ambulance form.
          </span>
        )}
        <div className="popupbtn">
          <button
            className="cancelbtn"
            onClick={() => {
              setPopUp(false);
            }}
          >
            Cancel
          </button>

          <button
            className="nextbtn"
            onClick={handleSubmit}
            disabled={submitting}
            style={{ color: "white" }}
          >
            {submitting ? "Submitting..." : "Submit"}
          </button>

        </div>
      </div>
    </>
  );
}

export default PopUp;
