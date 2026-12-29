// Which set is drawn: only the one the shot is in.
import React from 'react';
import { Armchair, Camp, Carpet, DiningRoom, Foreground, Horizon, Marquee, MoneyCart, ParadeGround, TowRope } from './props3d';
import { setAt, tentT } from './cues';
import { London } from './set_London';
import { Palace } from './set_Palace';
import { Durbar } from './set_Durbar';
import { Bank } from './set_Bank';
import { Field } from './set_Field';
const Tent: React.FC<{ t: number }> = ({ t }) => <><Horizon/><ParadeGround/><Camp t={t}/><Carpet/><Marquee/><DiningRoom t={tentT(t)}/><Armchair t={tentT(t)}/><MoneyCart t={tentT(t)}/><TowRope t={tentT(t)}/><Foreground/></>;
export const World: React.FC<{ t: number }> = ({ t }) => {
  const k = setAt(t);
  return <group name={k} key={k} dispose={null}>{k === 'tent' ? <Tent t={t}/> : k === 'london' ? <London t={t}/> : k === 'palace' ? <Palace t={t}/> : k === 'durbar' ? <Durbar t={t}/> : k === 'bank' ? <Bank t={t}/> : <Field t={t}/>}</group>;
};
