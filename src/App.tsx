import { BodyMapChart } from "./components/BodyMapChart";
import "./App.css";

function App() {
  return (
    <div className="shell">
      <header className="topbar">
        <div className="topbar-text">
          <p className="eyebrow">Local demo</p>
          <h1>Body regions</h1>
          <p className="lede">
            Illustrated front/back figure with simple regions — head, chest,
            abdomen, arms, legs, and back/glutes.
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