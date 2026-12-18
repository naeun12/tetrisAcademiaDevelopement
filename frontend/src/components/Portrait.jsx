/** @format */

import React from "react";
import { CH } from "../characters.js";

export default function Portrait({ i, big = false }) {
  const character = CH[i];

  if (!character) return null;

  return (
    <span
      className={"portrait" + (big ? " big" : "")}
      style={{ "--c": character.c }}>
      {character.art ? (
        <img src={character.art} alt={character.n} />
      ) : (
        <b>{character.n[0]}</b>
      )}
    </span>
  );
}
