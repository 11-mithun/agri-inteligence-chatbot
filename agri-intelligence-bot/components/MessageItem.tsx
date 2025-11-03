import React from 'react';
import { Message, CropData } from '../types';
import LoadingIndicator from './LoadingIndicator';
import AnalysisCard from './AnalysisCard';
import SuggestionChips from './SuggestionChips';

interface MessageItemProps {
  message: Message;
  onSendMessage: (text: string) => void;
  activeData: CropData[];
}

const getRainfallAnomalyText = (anomalyValue?: number): string => {
  if (anomalyValue === undefined || anomalyValue === 1.0) return '';
  if (anomalyValue < 1.0) return `, assuming drought conditions (${((1 - anomalyValue) * 100).toFixed(0)}% less rainfall)`;
  if (anomalyValue > 1.0) return `, assuming excessive rainfall conditions (${((anomalyValue - 1) * 100).toFixed(0)}% more rainfall)`;
  return '';
}

const MessageItem: React.FC<MessageItemProps> = ({ message, onSendMessage, activeData }) => {
  const isUser = message.sender === 'user';

  const renderBotMessage = () => {
    if (typeof message.content === 'string') {
      return <p className="whitespace-pre-wrap text-lg">{message.content}</p>;
    }
    if (message.content.type === 'loading') {
      return <LoadingIndicator />;
    }
    if (message.content.type === 'analysis') {
      const { params, isPrediction, soil_type_fallback, requested_soil_type, season_fallback, requested_season } = message.content.data;
      const rainfallText = getRainfallAnomalyText(params.rainfallAnomaly);
      
      let intro;
      if (isPrediction) {
        intro = `Certainly! Based on historical trends, here is my forecast for ${params.Crop} in ${params.State_Name} for the ${params.Season.trim()} season in the year ${params.Year}`;
      } else {
        intro = `Certainly! Here is the analysis for ${params.Crop} in ${params.State_Name} for the ${params.Season.trim()} season, based on the latest available data from ${params.Year}`;
      }
      
      if (params.Soil_Type && !soil_type_fallback) {
        intro += ` with ${params.Soil_Type} soil`;
      }
      
      intro += rainfallText;
      intro += ':';
      
      const fallbackNotices = [];
      if (season_fallback && requested_season) {
        fallbackNotices.push(`(Note: I couldn't find data for the "${requested_season}" season, so this analysis uses the most relevant data available for this crop and location, which is from the "${params.Season}" season.)`);
      }
      if (soil_type_fallback && requested_soil_type) {
        fallbackNotices.push(`(Note: I couldn't find data for "${requested_soil_type}" soil, so this analysis uses "${params.Soil_Type}" soil, the most common type for this context.)`);
      }

      return (
        <div className="space-y-4">
          <p className="whitespace-pre-wrap text-lg">{intro}</p>
          {fallbackNotices.length > 0 && (
            <div className="space-y-2">
              {fallbackNotices.map((notice, index) => (
                <p key={index} className="text-sm text-yellow-900 bg-yellow-200 border-l-4 border-yellow-500 p-3 rounded-r-md">{notice}</p>
              ))}
            </div>
          )}
          <AnalysisCard data={message.content.data} allData={activeData} />
          <SuggestionChips params={message.content.data.params} onSend={onSendMessage} />
        </div>
      );
    }
    return null;
  };

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-xl lg:max-w-4xl px-5 py-4 rounded-2xl shadow-lg ${isUser ? 'bg-accent text-light-text' : 'bg-white/90 text-dark-text'}`}>
        {isUser ? <p className="text-lg">{typeof message.content === 'string' ? message.content : ''}</p> : renderBotMessage()}
      </div>
    </div>
  );
};

export default MessageItem;