import * as React from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import cx from 'classnames';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
import { Cursor } from '../components/Cursor';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { AppTransition } from './AppTransition';
import LoadingContextProvider from '../context/LoadingContextProvider';
import CursorContextProvider from '../context/CursorContextProvider';
import MagicWordContextProvider from '../context/MagicWordContextProvider';
import MenuClickContextProvider from '../context/NavigationContextProvider';
import HeroContextProvider from '../context/HeroContextProvider';

gsap.registerPlugin(ScrollTrigger);

const StaticBg = React.lazy(() =>
	import('../components/StaticBg').then((module) => ({
		default: module.StaticBg,
	}))
);
const Home = React.lazy(() =>
	import('../pages/Home').then((module) => ({
		default: module.Home,
	}))
);
const Contact = React.lazy(() =>
	import('../pages/Contact').then((module) => ({
		default: module.Contact,
	}))
);
const Project = React.lazy(() =>
	import('../pages/Project').then((module) => ({
		default: module.Project,
	}))
);
const FourOhFour = React.lazy(() =>
	import('../pages/FourOhFour').then((module) => ({
		default: module.FourOhFour,
	}))
);

export const App = () => {
	const location = useLocation();
	const isHome = location.pathname === '/';

	// Header's fade-in is a ScrollTrigger tied to headerRef's position, computed
	// against the page's layout at the time it's created. Each route's content
	// (and the swapped-in webfonts) loads in asynchronously after that, so the
	// cached trigger position goes stale unless refreshed once things settle.
	React.useEffect(() => {
		document.fonts?.ready?.then(() => ScrollTrigger.refresh());
	}, []);

	React.useEffect(() => {
		const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
		return () => cancelAnimationFrame(raf);
	}, [location.pathname]);

	return (
		<div
			className={cx('app-container', {
				'app-container--home': isHome,
			})}
		>
			<React.Suspense fallback={null}>
				<StaticBg />
			</React.Suspense>
			<LoadingContextProvider>
				<CursorContextProvider>
					<MenuClickContextProvider>
						<MagicWordContextProvider>
							<HeroContextProvider>
								<AppTransition />
								{!isHome && <Header />}
								<main className="main">
									<React.Suspense fallback={null}>
										<Routes location={location}>
											<Route path="/" element={<Home />} />
											<Route path="/contact/" element={<Contact />} />
											<Route path="/project/:slug/" element={<Project />} />
											<Route path="*" element={<FourOhFour />} />
										</Routes>
									</React.Suspense>
								</main>
								{isHome && <Header />}
								<Footer />
								<Cursor />
							</HeroContextProvider>
						</MagicWordContextProvider>
					</MenuClickContextProvider>
				</CursorContextProvider>
			</LoadingContextProvider>
		</div>
	);
};
