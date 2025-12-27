"use client";

import { ChakraProvider, createSystem, defaultConfig } from "@chakra-ui/react";
import { ColorModeProvider } from "./color-mode";

const system = createSystem(defaultConfig, {
  theme: {
    tokens: {
      fonts: {
        heading: { value: "'Commissioner Regular', system-ui, sans-serif" },
        body: { value: "'Commissioner Regular', system-ui, sans-serif" },
      },
      fontWeights: {
        semibold: { value: 600 },
        bold: { value: 700 },
      },
      colors: {
        colorPalette: {
          50: { value: "#f0fdfa" },
          100: { value: "#ccfbf1" },
          200: { value: "#99f6e4" },
          300: { value: "#5eead4" },
          400: { value: "#2dd4bf" },
          500: { value: "#14b8a6" },
          600: { value: "#0d9488" },
          700: { value: "#0f766e" },
          800: { value: "#115e59" },
          900: { value: "#134e4a" },
          950: { value: "#042f2e" }
        }
      }
    },
    semanticTokens: {
      fonts: {
        heading: { value: "{fonts.heading}" },
        body: { value: "{fonts.body}" },
      }
    },
  }
});

export function Provider(props: { children: React.ReactNode }) {
  return (
    <ChakraProvider value={system}>
      <ColorModeProvider>{props.children}</ColorModeProvider>
    </ChakraProvider>
  );
}

