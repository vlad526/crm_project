import { createRoot } from "react-dom/client";
import "./index.css";
import { RouterProvider } from "react-router-dom";
import { routes } from "./routes/routes.tsx";
import { Provider } from "react-redux";
import { store } from "./components/store/store.ts";
import { setupAxiosInterceptors } from "./services/http/axios.ts";
import { authActions } from "./slices/authSlice.ts";
import { Toaster } from "react-hot-toast";

setupAxiosInterceptors({
  onTokensUpdated: (tokens) => store.dispatch(authActions.setTokens(tokens)),
  onUnauthorized: () => store.dispatch(authActions.logout()),
});

createRoot(document.getElementById("root")!).render(
  <Provider store={store}>
    <Toaster position="top-center" />
    <RouterProvider router={routes} />
  </Provider>
);