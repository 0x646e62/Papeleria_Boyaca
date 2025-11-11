import { useEffect, useRef, useState } from "react";

interface RecaptchaOptions {
  containerId: string;
  siteKey?: string;
}

export function useInvisibleRecaptcha({
  containerId,
  siteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY as string,
}: RecaptchaOptions) {
  const widgetIdRef = useRef<number | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!siteKey) {
      console.error("❌ Faltan las claves de reCAPTCHA en el .env");
      return;
    }

    // Evita cargar el script más de una vez
    if (!document.querySelector("script[src*='recaptcha/api.js']")) {
      const script = document.createElement("script");
      script.src = "https://www.google.com/recaptcha/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      document.body.appendChild(script);
    }

    // Esperar hasta que grecaptcha esté disponible
    const interval = setInterval(() => {
      const g = window.grecaptcha;
      if (g?.render && !widgetIdRef.current) {
        clearInterval(interval);

        const id = g.render(containerId, {
          sitekey: siteKey,
          size: "invisible",
          callback: (token: string) => {
            window.__lastRecaptchaToken = token;
          },
          "error-callback": () => {
            console.error("❌ Error interno del reCAPTCHA.");
          },
          "expired-callback": () => {
            console.warn("⚠️ El reCAPTCHA expiró.");
          },
        });

        widgetIdRef.current = id;
        setReady(true);
        console.log("✅ reCAPTCHA Invisible v2 listo en:", containerId);
      }
    }, 400);

    return () => clearInterval(interval);
  }, [containerId, siteKey]);

  const execute = async (): Promise<string | null> => {
    const g = window.grecaptcha;
    if (!ready || !g || widgetIdRef.current === null) {
      console.warn("⚠️ reCAPTCHA aún no está listo.");
      return null;
    }

    try {
      return await new Promise((resolve, reject) => {
        window.__lastRecaptchaToken = null;

        g.reset(widgetIdRef.current!);

        // ✅ v2 invisible: se ejecuta sin parámetros
        g.execute(widgetIdRef.current!);

        // Esperar hasta que callback global coloque el token
        const checkToken = setInterval(() => {
          if (window.__lastRecaptchaToken) {
            clearInterval(checkToken);
            resolve(window.__lastRecaptchaToken);
          }
        }, 200);

        // Fallback de 8 segundos
        setTimeout(() => {
          clearInterval(checkToken);
          if (!window.__lastRecaptchaToken) {
            console.warn("⚠️ Timeout esperando token reCAPTCHA");
            reject(null);
          }
        }, 8000);
      });
    } catch (err) {
      console.error("❌ Error general en reCAPTCHA:", err);
      return null;
    }
  };

  return { execute, ready };
}