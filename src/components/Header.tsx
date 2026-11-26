import { Button, makeStyles, tokens } from '@fluentui/react-components';
import { Navigation24Regular } from '@fluentui/react-icons';

const useStyles = makeStyles({
  menuButton: {
    display: 'none',
    '@media (max-width: 760px)': { display: 'inline-flex' },
  },
  icon: { color: tokens.colorBrandForeground1 },
});

interface HeaderProps {
  onMenuClick: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
  const styles = useStyles();
  return (
    <header className="topbar">
      <Button
        className={styles.menuButton}
        appearance="subtle"
        icon={<Navigation24Regular />}
        aria-label="Open navigation menu"
        onClick={onMenuClick}
      />
      <div className="brand-mark" aria-hidden="true">W</div>
      <div className="topbar-title">Weather Forecast Management</div>
      <div className="topbar-status"><span className="status-dot" /> Forecast operations</div>
    </header>
  );
}
