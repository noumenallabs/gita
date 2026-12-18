import { renderHook } from '@testing-library/react-native';
import * as ReactNative from 'react-native';
import { BREAKPOINTS, getBreakpoint, useBreakpoint } from '../useBreakpoint';

describe('useBreakpoint', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('getBreakpoint', () => {
    it('classifies widths below 768px as mobile', () => {
      expect(getBreakpoint(320)).toBe('mobile');
      expect(getBreakpoint(390)).toBe('mobile');
      expect(getBreakpoint(BREAKPOINTS.tablet - 1)).toBe('mobile');
    });

    it('classifies widths from 768px to 1023px as tablet', () => {
      expect(getBreakpoint(BREAKPOINTS.tablet)).toBe('tablet');
      expect(getBreakpoint(820)).toBe('tablet');
      expect(getBreakpoint(BREAKPOINTS.desktop - 1)).toBe('tablet');
    });

    it('classifies widths >= 1024px as desktop', () => {
      expect(getBreakpoint(BREAKPOINTS.desktop)).toBe('desktop');
      expect(getBreakpoint(1280)).toBe('desktop');
      expect(getBreakpoint(1440)).toBe('desktop');
    });
  });

  it('returns mobile flags for narrow viewports', () => {
    jest
      .spyOn(ReactNative.Dimensions, 'get')
      .mockReturnValue({ width: 390, height: 844, scale: 3, fontScale: 1 });

    const { result } = renderHook(() => useBreakpoint());
    expect(result.current).toEqual({
      breakpoint: 'mobile',
      width: 390,
      height: 844,
      isMobile: true,
      isTablet: false,
      isDesktop: false,
    });
  });

  it('returns tablet flags for mid-width viewports', () => {
    jest
      .spyOn(ReactNative.Dimensions, 'get')
      .mockReturnValue({ width: 820, height: 1180, scale: 2, fontScale: 1 });

    const { result } = renderHook(() => useBreakpoint());
    expect(result.current.breakpoint).toBe('tablet');
    expect(result.current.isTablet).toBe(true);
    expect(result.current.isMobile).toBe(false);
    expect(result.current.isDesktop).toBe(false);
  });

  it('returns desktop flags for wide viewports', () => {
    jest
      .spyOn(ReactNative.Dimensions, 'get')
      .mockReturnValue({ width: 1280, height: 800, scale: 1, fontScale: 1 });

    const { result } = renderHook(() => useBreakpoint());
    expect(result.current.breakpoint).toBe('desktop');
    expect(result.current.isDesktop).toBe(true);
    expect(result.current.isMobile).toBe(false);
    expect(result.current.isTablet).toBe(false);
  });
});
