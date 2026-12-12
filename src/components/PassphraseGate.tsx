import React, { useState } from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import { ACCESS_PASSPHRASE_HASH, sha256Hex } from '../config/assets';

const GATE_SESSION_KEY = 'a4hub_gate_unlocked';

export function isGateRequired(): boolean {
  if (!ACCESS_PASSPHRASE_HASH) return false;
  try {
    return sessionStorage.getItem(GATE_SESSION_KEY) !== ACCESS_PASSPHRASE_HASH;
  } catch {
    return true;
  }
}

export const PassphraseGate: React.FC<{ onUnlock: () => void }> = ({ onUnlock }) => {
  const [passphrase, setPassphrase] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passphrase.trim()) {
      setError('请输入访问口令。');
      return;
    }
    setChecking(true);
    setError(null);
    try {
      const digest = await sha256Hex(passphrase.trim());
      if (digest === ACCESS_PASSPHRASE_HASH) {
        try {
          sessionStorage.setItem(GATE_SESSION_KEY, ACCESS_PASSPHRASE_HASH);
        } catch {
          // ignore
        }
        onUnlock();
      } else {
        setError('口令校验未通过，请向 A4 课题组确认最新访问口令。');
      }
    } catch {
      setError('当前浏览器环境不支持 SHA-256 校验，请使用现代桌面或移动浏览器。');
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="gate-screen">
      <form className="gate-card" onSubmit={handleSubmit} noValidate>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span className="brand-glyph" aria-hidden="true">
            A4
          </span>
          <div>
            <h1 style={{ margin: 0, fontSize: '18px', fontWeight: 700 }}>
              A4 虚实融合文献知识库
            </h1>
            <p style={{ margin: '2px 0 0', fontSize: '12.5px', color: 'var(--ink-tertiary)' }}>
              输入访问口令，查阅论文与图表。
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label
            htmlFor="a4-passphrase-input"
            style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--ink-secondary)' }}
          >
            访问口令
          </label>
          <input
            id="a4-passphrase-input"
            name="passphrase"
            type="password"
            autoComplete="current-password"
            className="input-recessed"
            placeholder="请输入访问口令"
            value={passphrase}
            onChange={(e) => setPassphrase(e.target.value)}
            aria-invalid={Boolean(error)}
          />
          {error && (
            <p
              role="alert"
              style={{ margin: 0, fontSize: '12px', color: 'var(--sem-boundary)' }}
            >
              {error}
            </p>
          )}
        </div>

        <button type="submit" className="btn btn-primary" disabled={checking}>
          {checking ? (
            <>验证中…</>
          ) : (
            <>
              <Lock size={14} aria-hidden="true" />
              验证并进入知识库
            </>
          )}
        </button>

        <div
          style={{
            paddingTop: '12px',
            borderTop: '1px solid var(--border-subtle)',
            fontSize: '12px',
            color: 'var(--ink-tertiary)',
            lineHeight: 1.55,
            display: 'flex',
            gap: '8px',
          }}
        >
          <ShieldCheck size={15} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
          <span>
            本站仅用于 A4 研究团队与合作企业内部学术调研与讨论。所有论文原件及原文图表版权归原出版商与作者所有，请勿公开传播或用于商业再分发。
          </span>
        </div>
      </form>
    </div>
  );
};
