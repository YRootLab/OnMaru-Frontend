import { motion } from 'framer-motion';
import styled from '@emotion/styled';
import { palette, ringShadow } from '@/design-system/tokens';

export const FinishedBanner = styled(motion.div)`
  width: 100%;
  max-width: 330px;
  background: rgba(0, 184, 130, 0.08);
  border: none;
  box-shadow: ${ringShadow.light.card};
  border-radius: 10px;
  padding: 8px 12px;
  margin-top: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;

  [data-theme='dark'] & {
    background: rgba(0, 184, 130, 0.12);
    box-shadow: ${ringShadow.dark.card};
  }
`;

export const CompleteText = styled.div`
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  font-weight: 600;
  color: #191f28;

  [data-theme='dark'] & {
    color: #f8f9fa;
  }
`;

export const ViewJourneyBtn = styled.button`
  background: ${palette.juhong[700]};
  color: #ffffff;
  border: none;
  box-shadow: 0 3px 10px rgba(255, 85, 0, 0.32);
  padding: 6px 12px;
  border-radius: 7px;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);

  &:hover {
    background: ${palette.juhong[800]};
    transform: scale(1.03);
    box-shadow: 0 4px 14px rgba(255, 85, 0, 0.42);
  }

  &:active {
    transform: scale(0.96);
  }
`;
