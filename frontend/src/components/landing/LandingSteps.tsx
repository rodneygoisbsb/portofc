const steps = ['Lista de interesse', 'Abertura das inscrições', 'Pré-matrícula'];

export function LandingSteps() {
  return (
    <section id="como-funciona" className="landing-section landing-steps" aria-labelledby="landing-steps-title">
      <div className="landing-shell">
        <h2 id="landing-steps-title" className="landing-title landing-brush">Como funciona?</h2>
        <ol className="landing-step-list">
          {steps.map((step, index) => (
            <li key={step}><span aria-hidden="true">{index + 1}</span><strong>{step}</strong></li>
          ))}
        </ol>
        <p className="landing-description"><strong>100% gratuito.</strong> A lista de interesse não garante vaga. A matrícula depende da análise e aprovação da pré-matrícula pela equipe do projeto.</p>
      </div>
    </section>
  );
}
