import * as React from 'react';
import { CursorContext } from '../context/CursorContextProvider';
import { HoverElement } from './HoverElement';
import gsap from 'gsap';

function buildSrcSet(image) {
	const sizes = image?.media_details?.sizes;
	if (!sizes) return undefined;

	return Object.values(sizes)
		.filter((size) => size?.source_url && size?.width)
		.map((size) => size.source_url + ' ' + size.width + 'w')
		.join(', ') || undefined;
}

const ActiveImage = ({
	image,
	activeSlide,
	handleImageSlides,
	toggleCursor,
}) => {
	const activeImageContainerRef = React.useRef();
	const activeImageRef = React.useRef();

	React.useLayoutEffect(() => {
		if (activeImageRef.current) {
			gsap.fromTo(
				activeImageRef.current,
				{ opacity: 0, width: '25%' },
				{
					opacity: 1,
					width: '100%',
					duration: 0.5,
					delay: 0.2,
					objectFit: 'contain',
					position: 'absolute',
					top: 0,
					left: 0,
					ease: 'power1.inOut',
				}
			);
		}
	}, []);

	return (
		<HoverElement
			as="li"
			key={image?.id}
			className="hero--images--slide active"
			passedRef={activeImageContainerRef}
			id={'hero-slide-' + activeSlide}
			onClick={(e) => {
				handleImageSlides(e, null);
			}}
			onMouseEnter={(isHovering) => toggleCursor(isHovering)}
			onMouseLeave={(isHovering) => toggleCursor(isHovering)}
			aria-label={image?.alt_text}
		>
			<img
				ref={activeImageRef}
				src={image?.source_url}
				width={image?.media_details?.width}
				height={image?.media_details?.height}
				alt={image?.alt_text}
			/>
		</HoverElement>
	);
};

export const ImageGrid = ({ data }) => {
	const imageCount = data.length;
	const imageRefs = React.useRef([]);
	const [activeSlide, setActiveSlide] = React.useState(null);
	const sectionRef = React.useRef();
	// One stable ref object per image id, built once per `data` change so
	// HoverElement's passedRef (which needs a ref object, not a callback)
	// has something consistent to attach to across renders.
	const imageContainerRefs = React.useMemo(() => {
		const map = new Map();
		// eslint-disable-next-line react-hooks/refs -- creating ref objects up front here, not reading .current
		data.forEach((image) => map.set(image?.id, React.createRef()));
		return map;
	}, [data]);
	const [, setCursor] = React.useContext(CursorContext);

	const toggleCursor = (isHovering) => {
		setCursor(() => {
			return {
				active: isHovering,
				text: isHovering ? 'Click Me' : '',
			};
		});
	};

	const handleImageSlides = (e, index) => {
		e.preventDefault();
		setActiveSlide(index);
	};

	React.useLayoutEffect(() => {
		const nodes = Array.from(imageContainerRefs.values()).map(
			(ref) => ref.current
		);
		if (
			nodes.length === imageCount &&
			nodes.every(Boolean) &&
			window.scrollY === 0
		) {
			gsap.fromTo(
				nodes,
				{ opacity: 0, y: -40 },
				{
					opacity: 1,
					y: 0,
					duration: 0.5,
					delay: 0.2,
					stagger: 0.5,
					ease: 'power1.inOut',
					scrollTrigger: sectionRef.current,
				}
			);
		}
	}, [imageContainerRefs, imageCount]);

	return (
		<div className="hero--images">
			<ul className="hero--images--slider" ref={sectionRef}>
				{activeSlide === null
					? data.map((image, i) => {
							return (
								<HoverElement
									as="li"
									key={image?.id}
									className="hero--images--slide"
									passedRef={imageContainerRefs.get(image?.id)}
									id={'hero-slide-' + i}
									onClick={(e) => {
										handleImageSlides(e, i);
									}}
									onMouseEnter={(isHovering) => {
										toggleCursor(isHovering);
									}}
									onMouseLeave={(isHovering) => {
										toggleCursor(isHovering);
									}}
									aria-label={image?.alt_text}
								>
									<img
										ref={(el) => (imageRefs.current[i] = el)}
										src={image?.source_url}
										srcSet={i === 0 ? buildSrcSet(image) : undefined}
										sizes={i === 0 ? '100vw' : undefined}
										fetchPriority={i === 0 ? 'high' : undefined}
										loading={i === 0 ? 'eager' : undefined}
										width={image?.media_details?.width}
										height={image?.media_details?.height}
										alt={image?.alt_text}
									/>
								</HoverElement>
							);
						})
					: data
							.filter((image, key) => key === activeSlide)
							.map((image) => {
								return (
									<ActiveImage
										key={image?.id}
										image={image}
										activeSlide={activeSlide}
										handleImageSlides={handleImageSlides}
										toggleCursor={toggleCursor}
									/>
								);
							})}
			</ul>
		</div>
	);
};
