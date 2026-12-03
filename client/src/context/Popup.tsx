import {
  createContext, useContext, useEffect, useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction
} from "react";

// Popup message type
interface PopupMessage {
  msg: string;
  bgColor: string;
}

// Context type
interface PopupContextType {
  popUpMsg: PopupMessage;
  setPopup: Dispatch<SetStateAction<PopupMessage>>;
  showPopUp: boolean;
  setShowPopUp: Dispatch<SetStateAction<boolean>>;
}

// Provider props
interface PopupProviderProps {
  children: ReactNode;
}

const PopUpContext = createContext<PopupContextType | null>(null);

export function Popup({ children }: PopupProviderProps) {
  const [showPopUp, setShowPopUp] = useState(false)
  const [popUpMsg, setPopup] = useState<PopupMessage>({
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

// Custom hook
export const usePopup = (): PopupContextType => {
  const context = useContext(PopUpContext);

  if (!context) {
    throw new Error("usePopup must be used inside Popup Provider");
  }

  return context;
};