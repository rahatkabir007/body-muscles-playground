import { BodyMapChart } from "./components/BodyMapChart";
import "./App.css";

function App() {
  return (
    <div className="shell">
      <header className="topbar">
        <div className="topbar-text">
          <p className="eyebrow">Local demo</p>
          <h1>Muscle map</h1>
          <p className="lede">
            Tap regions on the figure or use shortcuts on the right. Single-muscle
            mode is on by default.
          </p>
        </div>
        <details className="fork-note">
          <summary>Using your fork</summary>
          <p>
            Set <code>body-muscles</code> to <code>file:../body-muscles</code> in{" "}
            <code>package.json</code>, build the library, then reinstall. See the
            repo root README.
          </p>
        </details>
      </header>
      <main>
        <BodyMapChart />
      </main>
    </div>
  );
}

export default App;