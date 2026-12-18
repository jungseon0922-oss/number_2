import React, { useState } from 'react';
import { AlertCircle, AlertTriangle, Calculator, CheckCircle2, XCircle } from 'lucide-react';

type Verdict = '합격' | '보충 시험' | '불합격';

interface CalculationResult {
  baseScore: number;
  bonusScore: number;
  thresholdScore: number;
  totalScore: number;
  verdict: Verdict;
  shortfall: number;
}

const roundScore = (value: number): number => Math.round(value * 10000) / 10000;

const formatScore = (value: number): string => {
  const rounded = roundScore(value);
  return Number.isInteger(rounded) ? String(rounded) : String(rounded);
};

export default function App() {
  const [baseInput, setBaseInput] = useState<string>('');
  const [bonusInput, setBonusInput] = useState<string>('');
  const [thresholdInput, setThresholdInput] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [isDirty, setIsDirty] = useState<boolean>(false);

  const parseValidNonNegativeNumber = (raw: string): number | null => {
    const trimmed = raw.trim();
    if (trimmed === '') {
      return null;
    }
    const num = Number(trimmed);
    if (!Number.isFinite(num) || num < 0) {
      return null;
    }
    return roundScore(num);
  };

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();

    const baseScore = parseValidNonNegativeNumber(baseInput);
    const bonusScore = parseValidNonNegativeNumber(bonusInput);
    const thresholdScore = parseValidNonNegativeNumber(thresholdInput);

    if (baseScore === null || bonusScore === null || thresholdScore === null) {
      setErrorMessage('값을 확인해 주세요');
      setResult(null);
      setIsDirty(false);
      return;
    }

    const totalScore = roundScore(baseScore + bonusScore);
    const supplementaryMin = roundScore(thresholdScore - 10);

    let verdict: Verdict;
    if (totalScore >= thresholdScore) {
      verdict = '합격';
    } else if (totalScore >= supplementaryMin) {
      verdict = '보충 시험';
    } else {
      verdict = '불합격';
    }

    const shortfall = verdict === '합격' ? 0 : roundScore(thresholdScore - totalScore);

    setErrorMessage('');
    setResult({
      baseScore,
      bonusScore,
      thresholdScore,
      totalScore,
      verdict,
      shortfall,
    });
    setIsDirty(false);
  };

  const handleInputChange =
    (setter: React.Dispatch<React.SetStateAction<string>>) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setter(e.target.value);
      if (errorMessage) {
        setErrorMessage('');
      }
      if (result) {
        setIsDirty(true);
      }
    };

  const renderVerdictVisual = (verdict: Verdict) => {
    if (verdict === '합격') {
      return {
        icon: <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0" aria-hidden="true" />,
        containerClass: 'bg-emerald-50 border-emerald-200',
        verdictTextClass: 'text-emerald-800',
        subTextClass: 'text-emerald-700',
      };
    }
    if (verdict === '보충 시험') {
      return {
        icon: <AlertTriangle className="w-6 h-6 text-amber-700 shrink-0" aria-hidden="true" />,
        containerClass: 'bg-amber-50 border-amber-200',
        verdictTextClass: 'text-amber-900',
        subTextClass: 'text-amber-800',
      };
    }
    return {
      icon: <XCircle className="w-6 h-6 text-rose-700 shrink-0" aria-hidden="true" />,
      containerClass: 'bg-rose-50 border-rose-200',
      verdictTextClass: 'text-rose-800',
      subTextClass: 'text-rose-700',
    };
  };

  const getScaleMetrics = (calc: CalculationResult) => {
    const supplementaryCut = Math.max(0, roundScore(calc.thresholdScore - 10));
    const maxAxis = Math.max(calc.thresholdScore * 1.25, calc.totalScore * 1.1, 100);
    const totalPct = Math.min(100, Math.max(0, (calc.totalScore / maxAxis) * 100));
    const thresholdPct = Math.min(100, Math.max(0, (calc.thresholdScore / maxAxis) * 100));
    const suppPct = Math.min(100, Math.max(0, (supplementaryCut / maxAxis) * 100));
    return { supplementaryCut, maxAxis, totalPct, thresholdPct, suppPct };
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* 앱 화면 맨 위 제목 줄: 제목·유형 + 같은 줄 오른쪽 끝 제작자 표기 */}
      <header className="w-full bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            합격 점수 계산기 (A형)
          </h1>
          <span className="text-sm sm:text-base font-medium text-slate-600 whitespace-nowrap shrink-0">
            제작자: 이현수
          </span>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* 입력 패널 */}
          <section
            aria-labelledby="input-section-title"
            className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 sm:p-7 flex flex-col justify-between"
          >
            <div>
              <h2 id="input-section-title" className="text-lg font-semibold text-slate-900">
                점수 입력
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                0 이상의 숫자를 입력한 뒤 계산하기를 누르세요.
              </p>

              <form onSubmit={handleCalculate} noValidate className="mt-6 space-y-5">
                <div>
                  <label
                    htmlFor="base-score"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    기본 점수
                  </label>
                  <input
                    id="base-score"
                    name="baseScore"
                    type="number"
                    min="0"
                    step="any"
                    inputMode="decimal"
                    placeholder="예: 75"
                    value={baseInput}
                    onChange={handleInputChange(setBaseInput)}
                    className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-slate-900 tabular-nums text-base placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="bonus-score"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    가산점
                  </label>
                  <input
                    id="bonus-score"
                    name="bonusScore"
                    type="number"
                    min="0"
                    step="any"
                    inputMode="decimal"
                    placeholder="예: 5"
                    value={bonusInput}
                    onChange={handleInputChange(setBonusInput)}
                    className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-slate-900 tabular-nums text-base placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="threshold-score"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    합격 기준 점수
                  </label>
                  <input
                    id="threshold-score"
                    name="thresholdScore"
                    type="number"
                    min="0"
                    step="any"
                    inputMode="decimal"
                    placeholder="예: 85"
                    value={thresholdInput}
                    onChange={handleInputChange(setThresholdInput)}
                    className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-slate-900 tabular-nums text-base placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition-colors"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full min-h-[44px] py-2.5 px-5 rounded-lg bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white font-semibold text-base inline-flex items-center justify-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-slate-900 cursor-pointer whitespace-nowrap"
                  >
                    <Calculator className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>계산하기</span>
                  </button>
                </div>
              </form>
            </div>
          </section>

          {/* 결과 및 판정 기준 패널 */}
          <section
            aria-labelledby="result-section-title"
            className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-7 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <h2 id="result-section-title" className="text-lg font-semibold text-slate-900">
                  판정 결과
                </h2>
                {isDirty && result && (
                  <span className="text-xs text-slate-500">
                    입력값이 변경되었습니다. 계산하기를 다시 눌러 주세요.
                  </span>
                )}
              </div>

              {/* 입력 검증 오류 메시지 */}
              {errorMessage && (
                <div
                  role="alert"
                  className="mt-6 rounded-lg border border-rose-200 bg-rose-50 p-5 flex items-center gap-3"
                >
                  <AlertCircle className="w-5 h-5 text-rose-700 shrink-0" aria-hidden="true" />
                  <p className="text-base font-semibold text-rose-800">{errorMessage}</p>
                </div>
              )}

              {/* 계산 결과 표시 (총점 + 판정 함께 표시 + 합격 아닐 때 부족분 출력) */}
              {!errorMessage && result && (
                <div className="mt-6 space-y-6">
                  {(() => {
                    const visual = renderVerdictVisual(result.verdict);
                    const scale = getScaleMetrics(result);

                    return (
                      <>
                        <div className={`rounded-xl border p-6 ${visual.containerClass}`}>
                          <div className="flex flex-wrap items-center justify-between gap-4">
                            <div>
                              <p className="text-sm font-medium text-slate-600">총점</p>
                              <p className="mt-1 text-4xl font-bold tracking-tight text-slate-900 tabular-nums">
                                {formatScore(result.totalScore)}점
                              </p>
                            </div>

                            <div className="text-left sm:text-right">
                              <p className="text-sm font-medium text-slate-600">판정</p>
                              <div className="mt-1 inline-flex items-center gap-2">
                                {visual.icon}
                                <span className={`text-2xl font-bold ${visual.verdictTextClass}`}>
                                  {result.verdict}
                                </span>
                              </div>
                            </div>
                          </div>

                          {result.verdict !== '합격' && (
                            <p
                              className={`mt-4 pt-4 border-t border-black/10 text-base font-semibold tabular-nums ${visual.subTextClass}`}
                            >
                              합격까지 {formatScore(result.shortfall)}점 부족
                            </p>
                          )}
                        </div>

                        {/* 점수 구성 요약 */}
                        <div className="grid grid-cols-3 gap-4 py-4 border-y border-slate-100">
                          <div>
                            <p className="text-xs text-slate-500">기본 점수</p>
                            <p className="mt-1 text-lg font-semibold text-slate-900 tabular-nums">
                              {formatScore(result.baseScore)}점
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500">가산점</p>
                            <p className="mt-1 text-lg font-semibold text-slate-900 tabular-nums">
                              +{formatScore(result.bonusScore)}점
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500">합격 기준 점수</p>
                            <p className="mt-1 text-lg font-semibold text-slate-900 tabular-nums">
                              {formatScore(result.thresholdScore)}점
                            </p>
                          </div>
                        </div>

                        {/* 점수 구간 시각화 바 */}
                        <div>
                          <div className="flex items-center justify-between text-xs text-slate-500 mb-2 tabular-nums">
                            <span>0점</span>
                            <span>
                              보충 기준 {formatScore(scale.supplementaryCut)}점 · 합격 기준{' '}
                              {formatScore(result.thresholdScore)}점
                            </span>
                          </div>
                          <svg
                            viewBox="0 0 100 6"
                            preserveAspectRatio="none"
                            className="h-3 w-full rounded-full bg-slate-100 overflow-hidden block"
                            role="img"
                            aria-label={`총점 ${formatScore(result.totalScore)}점, 합격 기준 ${formatScore(result.thresholdScore)}점`}
                          >
                            <rect
                              x="0"
                              y="0"
                              width={scale.totalPct}
                              height="6"
                              className={
                                result.verdict === '합격'
                                  ? 'fill-emerald-600'
                                  : result.verdict === '보충 시험'
                                    ? 'fill-amber-500'
                                    : 'fill-rose-600'
                              }
                            />
                            {result.thresholdScore >= 10 && (
                              <line
                                x1={scale.suppPct}
                                y1="0"
                                x2={scale.suppPct}
                                y2="6"
                                stroke="#94a3b8"
                                strokeWidth="0.6"
                              />
                            )}
                            <line
                              x1={scale.thresholdPct}
                              y1="0"
                              x2={scale.thresholdPct}
                              y2="6"
                              stroke="#0f172a"
                              strokeWidth="0.8"
                            />
                          </svg>
                        </div>
                      </>
                    );
                  })()}
                </div>
              )}

              {/* 초기 안내 상태 */}
              {!errorMessage && !result && (
                <div className="mt-8 py-10 text-center">
                  <p className="text-base font-medium text-slate-700">
                    왼쪽 입력칸에 점수를 입력하고 계산하기를 눌러 주세요.
                  </p>
                  <p className="mt-1.5 text-sm text-slate-500">
                    총점과 합격 여부, 필요 시 부족 점수가 여기에 표시됩니다.
                  </p>
                </div>
              )}
            </div>

            {/* 판정 규칙 안내 */}
            <div className="mt-8 pt-5 border-t border-slate-100">
              <h3 className="text-xs font-semibold text-slate-500 mb-2.5">판정 기준</h3>
              <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                <div className="py-2">
                  <dt className="font-semibold text-slate-800">합격</dt>
                  <dd className="mt-0.5 text-slate-500 tabular-nums">총점 ≥ 합격 기준 점수</dd>
                </div>
                <div className="py-2">
                  <dt className="font-semibold text-slate-800">보충 시험</dt>
                  <dd className="mt-0.5 text-slate-500 tabular-nums">
                    기준 점수 − 10 ≤ 총점 &lt; 기준 점수
                  </dd>
                </div>
                <div className="py-2">
                  <dt className="font-semibold text-slate-800">불합격</dt>
                  <dd className="mt-0.5 text-slate-500 tabular-nums">
                    총점 &lt; 기준 점수 − 10
                  </dd>
                </div>
              </dl>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
