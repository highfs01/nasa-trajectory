"use client";

import * as React from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Tooltip,
  Box,
} from "@mui/material";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import LightModeIcon from "@mui/icons-material/LightMode";
import { useColorMode } from "@/lib/providers";
import type { SxProps, Theme } from "@mui/material/styles";

const dotSx: SxProps<Theme> = {
  width: 10,
  height: 10,
  borderRadius: "50%",
  bgcolor: "secondary.main",
  boxShadow: (t: Theme) => `0 0 12px ${t.palette.secondary.main}`,
};

export default function Header() {
  const { mode, toggle } = useColorMode();
  return (
    <AppBar position="sticky" elevation={0}>
      <Toolbar sx={{ gap: 2 }}>
        <Box sx={dotSx} />
        <Typography
          variant="h6"
          component="div"
          sx={{ flexGrow: 1, letterSpacing: "0.18em" }}
        >
          Time&nbsp;·&nbsp;Motion
        </Typography>
        <Tooltip title={mode === "dark" ? "Switch to light" : "Switch to dark"}>
          <IconButton color="inherit" onClick={toggle} aria-label="toggle theme">
            {mode === "dark" ? <LightModeIcon /> : <DarkModeIcon />}
          </IconButton>
        </Tooltip>
      </Toolbar>
    </AppBar>
  );
}
