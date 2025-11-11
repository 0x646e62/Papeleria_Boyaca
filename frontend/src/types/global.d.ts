export {};

declare global {
  interface Window {
    grecaptcha: {
      render: (
        container: string | HTMLElement,
        parameters: {
          sitekey: string;
          size?: "invisible" | "normal" | "compact";
          callback?: (token: string) => void;
          "error-callback"?: () => void;
          "expired-callback"?: () => void;
        }
      ) => number;
      execute: (widgetId: number) => void;
      reset: (widgetId?: number) => void;
      ready: (callback: () => void) => void;
    };
    __lastRecaptchaToken?: string | null;
  }
}