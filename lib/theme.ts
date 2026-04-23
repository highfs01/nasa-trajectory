"use client";

import { createTheme, type ThemeOptions } from "@mui/material/styles";

// Sci-fi palette: deep space blue background, teal accents, red/green motion highlights
const base: ThemeOptions = {
  shape: { borderRadius: 10 },
  typography: {
    fontFamily:
      '"Inter", "Roboto", "Helvetica Neue", Arial, system-ui, sans-serif',
    h1: { fontWeight: 600, letterSpacing: "-0.02em" },
    h2: { fontWeight: 600, letterSpacing: "-0.01em" },
    h6: { fontWeight: 600, letterSpacing: "0.04em", textTransform: "uppercase" },
  },
};

export const darkTheme = createTheme({
  ...base,
  palette: {
    mode: "dark",
    primary: { main: "#4ad4ff" }, // cyan/blue
    secondary: { main: "#2ee6c1" }, // teal
    error: { main: "#ff5577" },
    success: { main: "#58ffb0" },
    background: {
      default: "#05080f",
      paper: "#0b1220",
    },
    text: {
      primary: "#e6f3ff",
      secondary: "#8aa6c4",
    },
    divider: "rgba(74, 212, 255, 0.15)",
  },
  components: {
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundImage:
            "linear-gradient(90deg, rgba(11,18,32,0.95), rgba(5,8,15,0.95))",
          borderBottom: "1px solid rgba(74, 212, 255, 0.2)",
          backdropFilter: "blur(8px)",
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
        },
      },
    },
  },
});

export const lightTheme = createTheme({
  ...base,
  palette: {
    mode: "light",
    primary: { main: "#0b6fa8" },
    secondary: { main: "#0a8f7a" },
    error: { main: "#d63457" },
    success: { main: "#1e9e5e" },
    background: {
      default: "#f3f7fb",
      paper: "#ffffff",
    },
    text: {
      primary: "#0b1220",
      secondary: "#44566c",
    },
    divider: "rgba(11, 111, 168, 0.18)",
  },
  components: {
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundImage:
            "linear-gradient(90deg, #ffffff, #eaf3fb)",
          borderBottom: "1px solid rgba(11, 111, 168, 0.2)",
          color: "#0b1220",
        },
      },
    },
  },
});
