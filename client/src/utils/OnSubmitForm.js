import axios from "axios";
const server = import.meta.env.VITE_SERVER;

const authHeaders = () => {
  const token = localStorage.getItem("token");
  return token && token !== "null" ? { Authorization: `Bearer ${token}` } : {};
};

// Both functions return { ok: true } when the server saved the form,
// or { ok: false, error } with a message to show the user.
const toError = (error) => ({
  ok: false,
  error: error.response?.data?.error || "Could not submit the form. Please check your connection and try again.",
});

export const OnSubmitForm = async (completeform, table1, table2, table3, table4, MainForm) => {
  try {
    const response = await axios.post(
      `${server}/${MainForm}`,
      { completeform, table1, table2, table3, table4 },
      { headers: authHeaders() }
    );
    const result = response.data.result || {};
    // Facility forms that say an ambulance is attached keep their code for the ambulance form.
    if (result.B14 == "Yes" || result.H2B9 == "Yes" || result.H3B9 == "Yes") {
      localStorage.setItem("Unique Code", `${MainForm} : ${JSON.stringify(result.uniqueCode)}`);
    }
    return { ok: true };
  } catch (error) {
    return toError(error);
  }
};

export const OnAMBSubmitForm = async (completeform, table1, table2, MainForm) => {
  try {
    const uniqueCode = localStorage.getItem("Unique Code");
    await axios.post(
      `${server}/${MainForm}`,
      { completeform, table1, table2, uniqueCode },
      { headers: authHeaders() }
    );
    return { ok: true };
  } catch (error) {
    return toError(error);
  }
};
