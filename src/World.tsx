import React from 'react';
import { setAt } from './cues';
import { PokhranBase, PokhranCIA, PokhranBunker, PokhranCamp, PokhranStorm, PokhranBlast } from './set_Pokhran';

export const World: React.FC<{ t: number }> = ({ t }) => {
  const k = setAt(t);
  return (
    <group name={k} key={k} dispose={null}>
      {k === 'tent' ? <PokhranBase t={t} /> :
       k === 'london' ? <PokhranCIA t={t} /> :
       k === 'palace' ? <PokhranBunker t={t} /> :
       k === 'durbar' ? <PokhranCamp t={t} /> :
       k === 'bank' ? <PokhranStorm t={t} /> :
       <PokhranBlast t={t} />}
    </group>
  );
};
