import { ShaderAnimation } from './shader-lines';

export default function ShaderLinesDemo() {
  return (
    <div
      style={{
        position: 'relative',
        height: '650px',
        width: '100%',
        overflow: 'hidden',
        borderRadius: '1.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      <ShaderAnimation />
      <span
        style={{
          position: 'relative',
          zIndex: 2,
          textAlign: 'center',
          fontSize: '4.5rem',
          lineHeight: 1,
          fontWeight: 700,
          letterSpacing: '-0.05em',
          color: '#ffffff',
          pointerEvents: 'none'
        }}
      >
        Shader Lines
      </span>
    </div>
  );
}
