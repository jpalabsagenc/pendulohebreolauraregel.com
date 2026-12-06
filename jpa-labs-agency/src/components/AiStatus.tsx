import { useEffect, useState } from 'react';
import { aiState, aiStateLabel, onAiStateChange, type AiState } from '../services/ai';

/** Indicador del estado de la IA: real (Claude) o simulada. */
export function useAiState() {
  const [state, setState] = useState<AiState>('comprobando');
  useEffect(() => {
    let alive = true;
    const refresh = () => void aiState().then((s) => alive && setState(s));
    refresh();
    const off = onAiStateChange(refresh);
    return () => {
      alive = false;
      off();
    };
  }, []);
  return state;
}

export function AiStatus() {
  const state = useAiState();
  const on = state === 'conectada';
  return (
    <span className={`ai-status ${on ? 'on' : ''}`} title={on ? 'Las respuestas las escribe Claude a través del servidor de la app' : 'Las respuestas son de demostración'}>
      <i />
      {aiStateLabel[state]}
    </span>
  );
}

/** Etiqueta pequeña bajo cada respuesta. */
export function ReplyTag({ ai }: { ai?: boolean }) {
  return <span className={`reply-tag ${ai ? 'ai' : ''}`}>{ai ? 'IA · Claude' : 'Simulada'}</span>;
}
