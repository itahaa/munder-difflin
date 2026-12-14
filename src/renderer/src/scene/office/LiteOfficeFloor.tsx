import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useStore, type Agent } from '@/store/store';
import { SpritePortrait } from '@/components/SpritePortrait';
import { PixelBadge, labelKeyByStatus } from '@/components/PixelBadge';
import { EngineMark } from '@/components/EngineMark';
import { ContextGauge, contextPercent, percentColor, segmentsOf } from '@/components/agentRow/ContextGauge';
import { Ago } from '@/components/agentRow/Ago';
import { useAgentMenu } from '@/components/agentRow/AgentContextMenu';
import { requestComposerFocus } from '@/components/MessageQueueComposer';
import { useHasTerminalDraft } from '@/components/terminalPool';
import { ticketOf, useTaskLedger } from '@/store/taskLedger';
import type { HiveTask } from '@/components/TasksKanban';
import { castMemberFor } from './castRoster';
import { actionWords } from '@shared/floorActionWord';
import { ENGINE_NAME } from '@shared/engine';
import { modelWord } from '@/store/config';
import { isLiteMode, setFloorMode } from '@/design/performance';
import { useRtl } from '@/i18n/useDirection';

export function LiteOfficeFloor() {
  const { t } = useTranslation();
  const rtl = useRtl();
  const agents = useStore((s) => s.agents);
  const selectedId = useStore((s) => s.selectedId);
  const select = useStore((s) => s.select);
  const setFullscreen = useStore((s) => s.setFullscreen);
  const setAddAgentOpen = useStore((s) => s.setAddAgentOpen);
  const openTaskDetail = useStore((s) => s.openTaskDetail);
  const requestCommandCenterTab = useStore((s) => s.requestCommandCenterTab);
  const { tasks } = useTaskLedger(isLiteMode() ? 10000 : 5000);

  const onMessage = useCallback((id: string) => {
    select(id);
    requestComposerFocus(id);
  }, [select]);

  const menu = useAgentMenu({
    onOpen: select,
    onMessage,
    onRename: select
  });

  const god = agents.find((a) => a.isGod);
  const workers = agents.filter((a) => !a.isGod);

  const workingCount = agents.filter((a) => a.status === 'working' || a.status === 'thinking' || a.status === 'compacting').length;
  const blockedCount = agents.filter((a) => a.status === 'blocked' || a.status === 'waiting' || a.status === 'looping').length;
  const idleCount = agents.filter((a) => a.status === 'idle' || a.status === 'success' || a.status === 'sleeping').length;

  const openGodTab = (tab: string) => {
    if (god) {
      if (selectedId !== god.id) select(god.id);
      requestCommandCenterTab(tab);
    }
  };

  return (
    <div
      data-lite-office-floor
      style={{
        width: '100%',
        height: '100%',
        overflowY: 'auto',
        overflowX: 'hidden',
        padding: '18px 20px 60px',
        background: 'var(--cth-cream-50)',
        boxShadow: 'inset 0 0 0 1px var(--cth-ink-100)',
        borderRadius: 'var(--cth-radius-lg, 14px)',
        display: 'flex',
        flexDirection: 'column',
        gap: 16
      }}
    >
      {/* Top Studio Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        flexWrap: 'wrap',
        paddingBottom: 12,
        borderBottom: '1px solid var(--cth-ink-100)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <div style={{
              fontFamily: 'var(--cth-font-display)',
              fontSize: 15,
              fontWeight: 700,
              color: 'var(--cth-ink-900)',
              letterSpacing: '-0.01em'
            }}>
              {rtl ? 'استوديو الوكلاء' : 'Agent Studio'}
            </div>
            <div style={{ fontSize: 12, color: 'var(--cth-ink-500)' }}>
              {rtl
                ? 'واجهة خفيفة بدون استهلاك رسوميات — انقر مرتين على أي وكيل لفتح التيرمينال الكامل'
                : 'Zero-WebGL studio floor — double-click any agent for fullscreen terminal'}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <StatPill label={rtl ? 'الكل' : 'Total'} count={agents.length} color="var(--cth-ink-500)" />
            <StatPill label={rtl ? 'يعمل الآن' : 'Working'} count={workingCount} color="var(--cth-status-working)" />
            <StatPill label={rtl ? 'جاهز' : 'Idle'} count={idleCount} color="var(--cth-status-idle)" />
            {blockedCount > 0 && (
              <StatPill label={rtl ? 'ينتظرك' : 'Needs you'} count={blockedCount} color="var(--cth-status-blocked)" />
            )}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <HeaderActionButton
            onClick={() => setAddAgentOpen(true)}
            primary
            label={rtl ? '+ إضافة وكيل' : '+ Add Agent'}
          />
          {god && (
            <>
              <HeaderActionButton
                onClick={() => openGodTab('tasks')}
                label={rtl ? 'المهام' : 'Tasks'}
              />
              <HeaderActionButton
                onClick={() => openGodTab('triggers')}
                label={rtl ? 'المشغلات' : 'Triggers'}
              />
            </>
          )}
          <HeaderActionButton
            onClick={() => setFloorMode('pixi')}
            title={rtl ? 'التبديل إلى مكتب البكسل الكلاسيكي (Pixi 2D)' : 'Switch to Classic 2D Pixi Office'}
            label={rtl ? '🎮 المكتب الكلاسيكي' : '🎮 Classic Pixi'}
          />
        </div>
      </div>

      {/* Commander / Lead Pod */}
      {god && (
        <PodCard
          agent={god}
          isGod
          selected={selectedId === god.id}
          ticket={ticketOf(tasks, god.id)}
          onSelect={() => select(god.id)}
          onOpenFullscreen={() => { if (god.ptyId) setFullscreen(god.id); else select(god.id); }}
          onOpenTask={(tid) => openTaskDetail(tid)}
          onContextMenu={(e) => menu.open(e, god.id)}
        />
      )}

      {/* Team Workers Grid */}
      {workers.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{
            fontSize: 11,
            fontWeight: 600,
            color: 'var(--cth-ink-500)',
            textTransform: 'uppercase',
            letterSpacing: '0.06em'
          }}>
            {rtl ? `فريق العمل (${workers.length})` : `Active Team (${workers.length})`}
          </div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(236px, 1fr))',
            gap: 12
          }}>
            {workers.map((w) => (
              <PodCard
                key={w.id}
                agent={w}
                selected={selectedId === w.id}
                ticket={ticketOf(tasks, w.id)}
                onSelect={() => select(w.id)}
                onOpenFullscreen={() => { if (w.ptyId) setFullscreen(w.id); else select(w.id); }}
                onOpenTask={(tid) => openTaskDetail(tid)}
                onContextMenu={(e) => menu.open(e, w.id)}
              />
            ))}
          </div>
        </div>
      )}

      {workers.length === 0 && god && (
        <div style={{
          padding: '20px 18px',
          borderRadius: 'var(--cth-radius-md, 10px)',
          background: 'var(--cth-cream-100)',
          boxShadow: 'inset 0 0 0 1px var(--cth-ink-100)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap'
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--cth-ink-900)' }}>
              {rtl ? 'القائد جاهز لاستقبال المهام' : 'Commander is ready on the floor'}
            </span>
            <span style={{ fontSize: 12, color: 'var(--cth-ink-500)' }}>
              {rtl
                ? 'يمكنك إضافة وكلاء متخصصين في البرمجة أو البحث أو التصميم والاختبار للعمل معه.'
                : 'Hire specialized agents (Developer, Designer, QA, Researcher) or upload custom photos.'}
            </span>
          </div>
          <HeaderActionButton
            onClick={() => setAddAgentOpen(true)}
            label={rtl ? '+ توظيف وكيل جديد' : '+ Hire Specialist'}
          />
        </div>
      )}

      {menu.element}
    </div>
  );
}

function StatPill({ label, count, color }: { label: string; count: number; color: string }) {
  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 6,
      padding: '3px 9px',
      borderRadius: 999,
      background: 'var(--cth-cream-200)',
      boxShadow: 'inset 0 0 0 1px var(--cth-ink-100)',
      fontSize: 11.5,
      color: 'var(--cth-ink-700)',
      fontWeight: 500
    }}>
      <span style={{ width: 7, height: 7, borderRadius: '50%', background: color, flexShrink: 0 }} />
      <span>{label}</span>
      <span style={{ fontFamily: 'var(--cth-font-figures)', fontWeight: 600, color: 'var(--cth-ink-900)' }}>{count}</span>
    </span>
  );
}

function HeaderActionButton({
  label,
  onClick,
  primary,
  title
}: {
  label: string;
  onClick: () => void;
  primary?: boolean;
  title?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      style={{
        height: 30,
        padding: '0 11px',
        borderRadius: 'var(--cth-radius-sm, 6px)',
        border: 'none',
        cursor: 'pointer',
        fontSize: 12,
        fontWeight: 600,
        background: primary ? 'var(--cth-brand, var(--cth-accent))' : 'var(--cth-cream-200)',
        color: primary ? '#FFFFFF' : 'var(--cth-ink-900)',
        boxShadow: primary ? 'none' : 'inset 0 0 0 1px var(--cth-ink-300)',
        transition: 'transform 100ms ease, opacity 120ms ease'
      }}
    >
      {label}
    </button>
  );
}

interface PodCardProps {
  agent: Agent;
  isGod?: boolean;
  selected: boolean;
  ticket?: HiveTask | null;
  onSelect: () => void;
  onOpenFullscreen: () => void;
  onOpenTask: (id: string) => void;
  onContextMenu: (e: React.MouseEvent) => void;
}

function PodCard({
  agent,
  isGod = false,
  selected,
  ticket,
  onSelect,
  onOpenFullscreen,
  onOpenTask,
  onContextMenu
}: PodCardProps) {
  const { t } = useTranslation();
  const rtl = useRtl();
  const typing = useHasTerminalDraft(agent.ptyId);
  const cast = castMemberFor(agent.character);
  const roleLabel = rtl ? (cast?.roleAr ?? agent.description) : (cast?.role ?? agent.description);
  const engine = ENGINE_NAME[agent.provider ?? 'claude'];
  const word = modelWord(agent.provider, agent.model) ?? t('fullscreenTerminal.cliDefault');
  const pct = contextPercent(agent.contextTokens, agent.contextLimit);
  const segments = pct !== null ? segmentsOf(pct) : Math.min(8, Math.max(0, agent.progress));
  const crashed = agent.exit?.verdict === 'crashed';

  const statusText = agent.exit
    ? `${crashed ? t('agentRow.crashed') : agent.exit.verdict === 'finished' ? t('agentRow.finished') : t('agentRow.stopped')}`
    : (agent.status !== 'idle' && agent.action)
      ? actionWords(agent.action, t)
      : (agent.lastPrompt || agent.recentAssistantText || (agent.action && actionWords(agent.action, t)) || t(labelKeyByStatus[agent.status]));

  const accentVar = `var(--cth-${agent.accent})`;
  const accentSoftVar = `var(--cth-${agent.accent}-light)`;

  return (
    <div
      role="button"
      tabIndex={0}
      data-lite-pod={agent.id}
      onClick={onSelect}
      onDoubleClick={onOpenFullscreen}
      onContextMenu={onContextMenu}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
      style={{
        padding: isGod ? '14px 16px' : '12px 14px',
        borderRadius: 'var(--cth-radius-md, 10px)',
        background: isGod
          ? `linear-gradient(135deg, ${accentSoftVar} 0%, var(--cth-cream-100) 58%)`
          : 'var(--cth-cream-100)',
        boxShadow: selected
          ? `inset 0 0 0 2px ${accentVar}, 0 6px 18px rgba(0,0,0,0.22)`
          : isGod
            ? `inset 0 0 0 1.5px ${accentVar}, 0 4px 14px rgba(0,0,0,0.14)`
            : 'inset 0 0 0 1px var(--cth-ink-100)',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        transition: 'box-shadow 140ms ease, transform 140ms ease',
        textAlign: rtl ? 'right' : 'left'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
        <div style={{
          width: isGod ? 54 : 44,
          height: isGod ? 54 : 44,
          borderRadius: 12,
          background: accentSoftVar,
          boxShadow: `inset 0 0 0 1.5px ${accentVar}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          flexShrink: 0
        }}>
          <SpritePortrait character={agent.character} size={isGod ? 50 : 40} rounded={10} />
        </div>

        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
            <span style={{
              fontSize: isGod ? 15 : 13.5,
              fontWeight: 700,
              color: 'var(--cth-ink-900)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}>
              {agent.name}
            </span>
            {isGod && (
              <span style={{
                fontSize: 10,
                fontWeight: 700,
                padding: '1px 7px',
                borderRadius: 999,
                background: accentVar,
                color: '#0B0E14',
                flexShrink: 0
              }}>
                {rtl ? 'القائد' : t('agentCard.boss')}
              </span>
            )}
            <PixelBadge
              status={typing ? 'typing' : agent.status}
              style={{ marginInlineStart: 'auto', fontSize: 11, padding: '1px 7px' }}
            />
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            minWidth: 0,
            fontSize: 11.5,
            color: 'var(--cth-ink-500)'
          }}>
            {roleLabel && (
              <span style={{
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                maxWidth: 180
              }}>
                {roleLabel}
              </span>
            )}
            <span style={{ opacity: 0.4 }}>·</span>
            <EngineMark provider={agent.provider} size={13} title={`${engine} · ${word}`} />
            <span style={{
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}>
              {word}
            </span>
          </div>
        </div>
      </div>

      {/* Live task / snippet line */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        minWidth: 0,
        padding: '7px 10px',
        borderRadius: 'var(--cth-radius-sm, 6px)',
        background: 'var(--cth-paper-100)',
        boxShadow: 'inset 0 0 0 1px var(--cth-ink-100)',
        fontSize: 12,
        color: agent.exit ? 'var(--cth-coral)' : 'var(--cth-ink-700)'
      }}>
        {!agent.exit && ticket && (
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onOpenTask(ticket.id); }}
            title={ticket.title}
            style={{
              border: 'none',
              borderRadius: 5,
              padding: '1px 6px',
              background: accentSoftVar,
              color: 'var(--cth-ink-900)',
              fontFamily: 'var(--cth-font-mono)',
              fontSize: 11,
              fontWeight: 600,
              cursor: 'pointer',
              flexShrink: 0
            }}
          >
            {ticket.id}
          </button>
        )}
        <span style={{
          flex: 1,
          minWidth: 0,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis'
        }}>
          {statusText}
        </span>
        {!agent.exit && <Ago ts={agent.recentTextTs} style={{ fontSize: 11, color: 'var(--cth-ink-500)' }} />}
      </div>

      {/* Bottom context meter */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <ContextGauge segments={segments} accent={agent.accent} height={4} />
        {pct !== null && (
          <span style={{
            fontFamily: 'var(--cth-font-figures)',
            fontSize: 11,
            fontWeight: 600,
            color: percentColor(pct),
            flexShrink: 0
          }}>
            {pct}%
          </span>
        )}
      </div>
    </div>
  );
}
