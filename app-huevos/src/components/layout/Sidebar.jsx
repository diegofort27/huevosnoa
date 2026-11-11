'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { useAuth } from '@/components/providers/AuthProvider';
import { useBrand } from '@/components/providers/BrandProvider';
import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';

const STORAGE_KEY_BASE = 'sidebar_main_menu_order';

export default function Sidebar({ isOpen, onClose }) {
    const t = useTranslations('nav');
    const locale = useLocale();
    const pathname = usePathname();
    const { hasPermission, profile, profileLoading } = useAuth();
    const { companyName, companyLogoUrl } = useBrand();

    const [menuOrder, setMenuOrder] = useState([]);
    const [draggedKey, setDraggedKey] = useState(null);
    const [dragOverKey, setDragOverKey] = useState(null);
    const wasDraggingRef = useRef(false);

    useEffect(() => {
        try {
            const userKey = profile?.id ? `${STORAGE_KEY_BASE}_${profile.id}` : null;
            const saved = (userKey && localStorage.getItem(userKey)) || localStorage.getItem(STORAGE_KEY_BASE);
            if (saved) {
                const parsed = JSON.parse(saved);
                if (Array.isArray(parsed)) {
                    setMenuOrder(parsed);
                }
            }
        } catch (e) {
            console.error('Error loading sidebar order:', e);
        }
    }, [profile?.id]);

    const saveMenuOrder = (newOrder) => {
        setMenuOrder(newOrder);
        try {
            localStorage.setItem(STORAGE_KEY_BASE, JSON.stringify(newOrder));
            if (profile?.id) {
                localStorage.setItem(`${STORAGE_KEY_BASE}_${profile.id}`, JSON.stringify(newOrder));
            }
        } catch (e) {
            console.error('Error saving sidebar order:', e);
        }
    };

    const handleResetOrder = () => {
        setMenuOrder([]);
        try {
            localStorage.removeItem(STORAGE_KEY_BASE);
            if (profile?.id) {
                localStorage.removeItem(`${STORAGE_KEY_BASE}_${profile.id}`);
            }
        } catch (e) {
            console.error('Error resetting sidebar order:', e);
        }
    };

    const isActive = (path) => {
        const fullPath = `/${locale}/${path}`;
        return pathname === fullPath || pathname.endsWith(`/${path}`);
    };

    const mainMenuItems = [
        { href: `/${locale}/venta-rapida`, icon: '⚡', label: 'Venta Rápida', key: 'venta-rapida', permissions: ['sales.create'] },
        { href: `/${locale}/arqueo`, icon: '🧮', label: 'Arqueo', key: 'arqueo', permission: 'arqueo.view' },
        { href: `/${locale}/clientes`, icon: '👥', label: t('clients'), key: 'clientes', permission: 'clients.manage' },
        { href: `/${locale}/cobranzas`, icon: '💳', label: t('collections'), key: 'cobranzas', permissions: ['collections.view', 'collections.create', 'collections.delete'] },
        { href: `/${locale}/compras`, icon: '🛒', label: 'Compras', key: 'compras', permission: 'purchases.manage' },
        { href: `/${locale}/cuentas`, icon: '📒', label: t('accounts'), key: 'cuentas', permission: 'accounts.view' },
        { href: `/${locale}/gastos`, icon: '💸', label: 'Egresos', key: 'gastos', permission: 'expenses.manage' },
        { href: `/${locale}/insights`, icon: '💡', label: t('insights'), key: 'insights', permission: 'dashboard.view' },
        { href: `/${locale}/precios`, icon: '💲', label: t('prices'), key: 'precios', permission: 'prices.manage' },
        { href: `/${locale}/productos`, icon: '📦', label: t('products'), key: 'productos', permission: 'products.manage' },
        { href: `/${locale}/proveedores`, icon: '🏭', label: 'Proveedores', key: 'proveedores', permission: 'suppliers.manage' },
        { href: `/${locale}/recibos`, icon: '🧾', label: 'Recibos', key: 'recibos', permission: 'collections.view' },
        { href: `/${locale}/reparto`, icon: '🚚', label: 'Reparto', key: 'reparto', permission: 'delivery.view' },
        { href: `/${locale}/overview`, icon: '📊', label: t('overview'), key: 'overview', permission: 'dashboard.view' },
        { href: `/${locale}/usuarios`, icon: '👤', label: 'Usuarios', key: 'usuarios', permission: 'users.manage' },
        { href: `/${locale}/auditoria`, icon: '🕵️', label: 'Auditoría', key: 'auditoria', permission: 'users.manage' },
        { href: `/${locale}/ventas`, icon: '🛒', label: t('sales'), key: 'ventas', permissions: ['sales.view', 'sales.create', 'sales.edit', 'sales.delete'] },
        { href: `/${locale}/zonas`, icon: '🗺️', label: 'Zonas', key: 'zonas', permission: 'zones.manage' },
        { href: `/${locale}/settings`, icon: '⚙️', label: t('settings'), key: 'settings' }
    ];

    const reportItems = [
        { href: `/${locale}/reportes/charts`, icon: '📈', label: t('charts'), key: 'charts', permission: 'reports.view' },
        { href: `/${locale}/reportes/analytics`, icon: '📉', label: t('analytics'), key: 'analytics', permission: 'reports.view' },
        { href: `/${locale}/reportes/estado-resultados`, icon: '📋', label: t('incomeStatement'), key: 'estado-resultados', permission: 'reports.view' },
        { href: `/${locale}/reportes/estado-patrimonial`, icon: '🏛️', label: 'Sit. Patrimonial', key: 'estado-patrimonial', permission: 'reports.view' },
        { href: `/${locale}/reportes/download`, icon: '📥', label: t('downloadCenter'), key: 'download', permission: 'reports.view' }
    ];

    const fiscalItems = [
        { href: `/${locale}/fiscal`, icon: '🧾', label: 'Dashboard Fiscal', key: 'fiscal', permission: 'fiscal.view' },
        { href: `/${locale}/fiscal/libro-iva`, icon: '📚', label: 'Libro IVA', key: 'libro-iva', permission: 'fiscal.view' },
        { href: `/${locale}/fiscal/comprobantes`, icon: '🗃️', label: 'Comprobantes', key: 'comprobantes', permission: 'fiscal.view' },
        { href: `/${locale}/fiscal/configuracion`, icon: '⚙️', label: 'Config. Fiscal', key: 'config-fiscal', permission: 'fiscal.manage' }
    ];

    const systemItems = [
        { href: `/${locale}/backup`, icon: '💾', label: 'Backup', key: 'backup', permission: 'dashboard.view' },
        { href: `/${locale}/ayuda`, icon: '📖', label: 'Manual & Ayuda', key: 'ayuda' }
    ];

    const checkItemPermission = (item) => {
        if (!item.permission && !item.permissions) return true;
        if (item.permission) return hasPermission(item.permission);
        if (item.permissions) return item.permissions.some(p => hasPermission(p));
        return false;
    };

    const filteredMainMenuItems = mainMenuItems.filter(checkItemPermission);
    const filteredReportItems = reportItems.filter(checkItemPermission);
    const filteredFiscalItems = fiscalItems.filter(checkItemPermission);
    const filteredSystemItems = systemItems.filter(checkItemPermission);

    // Skeleton placeholder while profile/permissions are loading
    const renderSkeletonItems = (count = 8) => (
        Array.from({ length: count }).map((_, i) => (
            <div key={`skeleton-${i}`} className="nav-item" style={{ opacity: 0.4, pointerEvents: 'none' }}>
                <span className="nav-item-icon" style={{
                    width: '20px', height: '20px',
                    background: 'var(--bg-hover)', borderRadius: '4px',
                    animation: 'skeleton-pulse 1.5s infinite ease-in-out'
                }}></span>
                <span style={{
                    display: 'inline-block', height: '12px', borderRadius: '4px',
                    background: 'var(--bg-hover)',
                    width: `${60 + Math.random() * 40}%`,
                    animation: 'skeleton-pulse 1.5s infinite ease-in-out',
                    animationDelay: `${i * 0.1}s`
                }}></span>
            </div>
        ))
    );

    // Show skeleton if profile is still loading and no items are available
    const showSkeleton = profileLoading && filteredMainMenuItems.length === 0;

    // Fallback: if profile failed to load completely (profile=null), we might show all items or hide them.
    // However, if profile exists, we MUST only show filtered items, even if it's empty.
    const rawDisplayMainItems = showSkeleton ? [] :
        (profile ? filteredMainMenuItems : mainMenuItems);

    const displayMainItems = [...rawDisplayMainItems].sort((a, b) => {
        if (!menuOrder || menuOrder.length === 0) return 0;
        const idxA = menuOrder.indexOf(a.key);
        const idxB = menuOrder.indexOf(b.key);
        if (idxA === -1 && idxB === -1) return 0;
        if (idxA === -1) return 1;
        if (idxB === -1) return -1;
        return idxA - idxB;
    });

    const handleDragStart = (e, key) => {
        wasDraggingRef.current = true;
        setDraggedKey(key);
        e.dataTransfer.effectAllowed = 'move';
        try {
            e.dataTransfer.setData('text/plain', key);
        } catch (_) {}
    };

    const handleDragOver = (e, targetKey) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        if (!draggedKey || draggedKey === targetKey) return;
        setDragOverKey(targetKey);

        const currentKeys = displayMainItems.map(item => item.key);
        const fromIndex = currentKeys.indexOf(draggedKey);
        const toIndex = currentKeys.indexOf(targetKey);
        if (fromIndex === -1 || toIndex === -1 || fromIndex === toIndex) return;

        const updatedKeys = [...currentKeys];
        updatedKeys.splice(fromIndex, 1);
        updatedKeys.splice(toIndex, 0, draggedKey);

        // Preserve any non-displayed keys at the end
        const allKeys = mainMenuItems.map(i => i.key);
        const missingKeys = allKeys.filter(k => !updatedKeys.includes(k));
        saveMenuOrder([...updatedKeys, ...missingKeys]);
    };

    const handleDragEnd = () => {
        setDraggedKey(null);
        setDragOverKey(null);
        setTimeout(() => {
            wasDraggingRef.current = false;
        }, 50);
    };

    const displayReportItems = showSkeleton ? [] :
        (profile ? filteredReportItems : reportItems);
    const displayFiscalItems = showSkeleton ? [] :
        (profile ? filteredFiscalItems : fiscalItems);
    const displaySystemItems = showSkeleton ? [] :
        (profile ? filteredSystemItems : systemItems);

    return (
        <>
            {showSkeleton && (
                <style>{`
                    @keyframes skeleton-pulse {
                        0% { opacity: 0.4; }
                        50% { opacity: 0.8; }
                        100% { opacity: 0.4; }
                    }
                `}</style>
            )}
            {isOpen && (
                <div
                    onClick={onClose}
                    style={{
                        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                        backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 998
                    }}
                    className="sidebar-overlay"
                />
            )}
            <aside className={`sidebar${isOpen ? ' sidebar-open' : ''}`}>
                <div className="logo">
                    <div className="logo-icon" style={{ overflow: 'hidden', borderRadius: '8px' }}>
                        {companyLogoUrl ? (
                            <img
                                src={companyLogoUrl}
                                alt="Logo empresa"
                                style={{ width: '32px', height: '32px', objectFit: 'contain', borderRadius: '8px' }}
                            />
                        ) : (
                            '🥚'
                        )}
                    </div>
                    <span>{companyName}</span>
                </div>
                <nav className="nav-section">
                    <div className="nav-section-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span>{t('mainMenu')}</span>
                        {menuOrder.length > 0 && (
                            <button
                                type="button"
                                onClick={handleResetOrder}
                                title="Restablecer orden original"
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    color: 'var(--text-muted)',
                                    fontSize: '11px',
                                    cursor: 'pointer',
                                    padding: '2px 4px',
                                    borderRadius: '4px'
                                }}
                            >
                                ↺
                            </button>
                        )}
                    </div>
                    <div className="nav-items-grid">
                        {showSkeleton ? renderSkeletonItems(10) : (
                            displayMainItems.map((item) => {
                                const isBeingDragged = draggedKey === item.key;
                                const isDragTarget = dragOverKey === item.key && draggedKey !== item.key;
                                return (
                                    <Link
                                        key={item.key}
                                        href={item.href}
                                        draggable
                                        onDragStart={(e) => handleDragStart(e, item.key)}
                                        onDragOver={(e) => handleDragOver(e, item.key)}
                                        onDrop={(e) => {
                                            e.preventDefault();
                                            handleDragEnd();
                                        }}
                                        onDragEnd={handleDragEnd}
                                        className={`nav-item nav-item-draggable ${isActive(item.key) ? 'active' : ''}`}
                                        style={{
                                            opacity: isBeingDragged ? 0.45 : 1,
                                            transform: isBeingDragged ? 'scale(0.95)' : 'none',
                                            outline: isDragTarget ? '2px dashed var(--accent-primary)' : 'none',
                                            position: 'relative',
                                            userSelect: 'none'
                                        }}
                                        onClick={(e) => {
                                            if (wasDraggingRef.current) {
                                                e.preventDefault();
                                                return;
                                            }
                                            if (onClose) onClose();
                                        }}
                                        title="Arrastrar para reordenar"
                                    >
                                        <span className="nav-drag-handle" aria-hidden="true">⋮⋮</span>
                                        <span className="nav-item-icon">{item.icon}</span>
                                        <span>{item.label}</span>
                                    </Link>
                                );
                            })
                        )}
                    </div>
                </nav>
                {!showSkeleton && displayFiscalItems.length > 0 && (
                    <nav className="nav-section">
                        <div className="nav-section-title">Fiscal</div>
                        {displayFiscalItems.map((item) => (
                            <Link key={item.key} href={item.href}
                                className={`nav-item ${isActive(item.key) ? 'active' : ''}`}
                                onClick={onClose}>
                                <span className="nav-item-icon">{item.icon}</span>
                                <span>{item.label}</span>
                            </Link>
                        ))}
                    </nav>
                )}
                {!showSkeleton && displayReportItems.length > 0 && (
                    <nav className="nav-section">
                        <div className="nav-section-title">{t('reports')}</div>
                        {displayReportItems.map((item) => (
                            <Link key={item.key} href={item.href}
                                className={`nav-item ${isActive(item.key) ? 'active' : ''}`}
                                onClick={onClose}>
                                <span className="nav-item-icon">{item.icon}</span>
                                <span>{item.label}</span>
                            </Link>
                        ))}
                    </nav>
                )}
                {!showSkeleton && displaySystemItems.length > 0 && (
                    <nav className="nav-section">
                        <div className="nav-section-title">Sistema</div>
                        {displaySystemItems.map((item) => (
                            <Link key={item.key} href={item.href}
                                className={`nav-item ${isActive(item.key) ? 'active' : ''}`}
                                onClick={onClose}>
                                <span className="nav-item-icon">{item.icon}</span>
                                <span>{item.label}</span>
                            </Link>
                        ))}
                    </nav>
                )}
                <div className="lang-switcher-mobile show-mobile" style={{padding: '0 16px 16px'}}>
                <div style={{fontSize: '11px', color: 'var(--text-muted)', marginBottom: '8px'}}>IDIOMA</div>
                <div style={{display: 'flex', gap: '8px'}}>
                    <a href={`/es${pathname.replace(/^\/(es|en)/, '')}`} style={{padding: '6px 16px', borderRadius: '6px', background: locale === 'es' ? 'var(--accent-primary)' : 'transparent', color: 'white', fontWeight: '600', fontSize: '13px', textDecoration: 'none'}}>ES</a>
                    <a href={`/en${pathname.replace(/^\/(es|en)/, '')}`} style={{padding: '6px 16px', borderRadius: '6px', background: locale === 'en' ? 'var(--accent-primary)' : 'transparent', color: 'white', fontWeight: '600', fontSize: '13px', textDecoration: 'none'}}>EN</a>
                </div>
            </div>
            <div className="upgrade-banner">
                    <div className="upgrade-banner-title"><span>⚡</span> Pro version available!</div>
                    <p className="upgrade-banner-text">Check out the new version now!<br />Operations now load faster.</p>
                    <a href="#">Not now &nbsp; Upgrade!</a>
                </div>
            </aside>
        </>
    );
}
