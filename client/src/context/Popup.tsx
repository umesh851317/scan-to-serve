import { createContext, useContext, useEffect, useState } from "react";

const PopUpContext = createContext(null);
export function Popup({ children }) {
  const [showPopUp, setShowPopUp] = useState(false)
  const [popUpMsg, setPopup] = useState({
    msg: "",
    bgColor: ""
  })
  useEffect(() => {
    if (showPopUp) {
      setTimeout(() => {
        setShowPopUp(false);
        setPopup({
          msg: "",
          bgColor: "",
        });
      }, 2500);
    }
  }, [showPopUp])
  return (
    <PopUpContext.Provider
      value={{ popUpMsg, setPopup, showPopUp, setShowPopUp }}
    >
      {children}
    </PopUpContext.Provider>
  )
}

export const usePopup = () => useContext(PopUpContext);   // create custome hook for reused 
