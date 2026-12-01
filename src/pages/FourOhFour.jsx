import * as React from "react";
import '@styles/pages/_four-oh-four.scss';
import { HoverElement } from "../components/HoverElement";
import { CursorContext } from "../context/CursorContextProvider";
import { LoadingContext } from "../context/LoadingContextProvider";

export function FourOhFour() {
  const [loading] = React.useContext(LoadingContext);
  const [, setCursor] = React.useContext(CursorContext);
  if (loading.isLoading) return null;

  const toggleCursor = (isHovering) => {
    setCursor(() => {
      return {
        active: isHovering,
      };
    });
  };
  
  return (
    <div className="four-oh-four">
      <div className="four-oh-four--container">
        <div className="four-oh-four--content">
          <h1>Oh No!</h1>
          <p>There&apos;s no magic in NOT finding what you&apos;re looking for, it seems the page you&apos;re trying to find no longer exists.</p>
          <HoverElement
            className="btn btn--large"
            href="/"
            onMouseEnter={(isHovering) => toggleCursor(isHovering)}
            onMouseLeave={(isHovering) => toggleCursor(isHovering)}
            aria-label="Navigate Home"
            reloadDocument
          >
            {"Back To Home"}
          </HoverElement>
        </div>
      </div>
    </div>
  );
}