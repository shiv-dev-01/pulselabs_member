import { Styles } from "react-joyride";

export const TOUR_STYLES: Styles = {
  options: {
    arrowColor: "#D87220",
    backgroundColor: "#fff",
    overlayColor: "rgba(0, 0, 0, 0.75)",
    primaryColor: "#D87220",
    textColor: "#374151",
    zIndex: 1000,
    spotlightPadding: 16,
  },
  tooltipContainer: {
    textAlign: "left",
    padding: "24px",
    borderRadius: "12px",
    boxShadow: "0 20px 40px -12px rgba(0, 0, 0, 0.15)",
    maxWidth: "420px",
    width: "100%",
    backgroundColor: "#fff",
    border: "1px solid rgba(0, 0, 0, 0.1)",
  },
  buttonNext: {
    padding: "10px 20px",
    fontSize: "14px",
    backgroundColor: "#D87220",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: 600,
    transition: "all 0.2s",
    "&:hover": {
      backgroundColor: "#C25E18",
      transform: "translateY(-1px)",
    },
  },
  buttonBack: {
    marginRight: "10px",
    padding: "10px 20px",
    fontSize: "14px",
    backgroundColor: "transparent",
    border: "1px solid #D87220",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: 500,
    transition: "all 0.2s",
    color: "#D87220",
    "&:hover": {
      borderColor: "#C25E18",
      color: "#C25E18",
      transform: "translateY(-1px)",
    },
  },
  buttonSkip: {
    padding: "10px",
    fontSize: "14px",
    color: "#D87220",
    backgroundColor: "transparent",
    border: "none",
    cursor: "pointer",
    fontWeight: 500,
    transition: "all 0.2s",
    "&:hover": {
      color: "#C25E18",
    },
  },
  tooltip: {
    fontSize: "14px",
    lineHeight: 1.6,
  },
  tooltipTitle: {
    fontSize: "18px",
    fontWeight: 600,
    marginBottom: "12px",
    color: "#D87220",
  },
  tooltipContent: {
    marginBottom: "20px",
    color: "#4B5563",
    fontSize: "15px",
  },
  spotlight: {
    backgroundColor: "transparent",
    border: "2px solid #D87220",
    borderRadius: "12px",
  },
};

export const TOUR_LOCALE = {
  back: "Previous",
  close: "Close",
  last: "Got it!",
  next: "Next",
  skip: "Skip tour",
};
