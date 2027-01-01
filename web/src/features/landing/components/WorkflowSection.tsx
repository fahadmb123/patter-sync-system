import phone from '../../../assets/mobile-preview.jpg';
import { WORKFLOW_STEPS } from '../data';

export function WorkflowSection() {
  return (
    <section id="workflow" className="frame duo">
      <div className="handset" id="android-app">
        <img src={phone} loading="lazy" alt="PatterSync Android mic and Malayalam preview" />
      </div>
      <div>
        <span className="kicker">Android mic</span>
        <h2>How it works</h2>
        <ol>
          {WORKFLOW_STEPS.map(step => (
            <li key={step.number}>
              <span>{step.number}</span>
              <div><h3>{step.title}</h3><p>{step.description}</p></div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
