import React from 'react';
import { Link } from 'react-router-dom';
import { Container, Grid, Box, Button } from '@mui/material';
import styled from 'styled-components';
import StudentsImage from '../assets/image.png'; // imported from src/assets

const Homepage = () => {
    return (
        <StyledContainer>
            <Grid container spacing={2} alignItems="center">
                {/* Left image column */}
                <Grid item xs={12} md={5}>
                    <img
                        src={StudentsImage}
                        alt="students"
                        style={{
                            width: '100%',
                            maxHeight: '80vh',
                            objectFit: 'contain',
                        }}
                    />
                </Grid>

                {/* Right content column */}
                <Grid item xs={12} md={7}>
                    <StyledPaper>
                        <StyledTitle>
                            Welcome to
                            <br />
                            Student Management
                            <br />
                            System
                        </StyledTitle>
                        <StyledText>
                            Streamline student management, class organization, and add students and faculty.
                            Seamlessly track attendance, assess performance, and provide feedback.
                            Access records, view marks, and communicate effortlessly.
                        </StyledText>
                        <StyledBox>
                            <StyledLink to="/choose">
                                <PrimaryButton variant="contained" fullWidth>
                                    Login
                                </PrimaryButton>
                            </StyledLink>
                            <StyledLink to="/chooseasguest">
                                <SecondaryButton variant="outlined" fullWidth>
                                    Login as Guest
                                </SecondaryButton>
                            </StyledLink>
                            <StyledText>
                                Don't have an account?{' '}
                                <Link to="/Adminregister" style={{ color: "#0d1b2a" }}>
                                    Sign up
                                </Link>
                            </StyledText>
                        </StyledBox>
                    </StyledPaper>
                </Grid>
            </Grid>
        </StyledContainer>
    );
};

export default Homepage;

// ---------------- Styled Components ----------------

const StyledContainer = styled(Container)`
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 24px;
  background-color: #e8f0fb; /* light greyish blue */
`;

const StyledPaper = styled.div`
  padding: 24px;
  background-color: #ffffff; /* white card background */
  display: flex;
  flex-direction: column;
  justify-content: center;
`;

const StyledBox = styled(Box)`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px; /* smaller gap to fit everything */
  padding: 16px;
`;

const StyledTitle = styled.h1`
  font-size: 2.5rem; /* slightly smaller to fit better */
  color: #0d1b2a; /* dark blue / blackish */
  font-weight: bold;
  letter-spacing: normal;
  line-height: 1.2;
  margin-bottom: 16px;
`;

const StyledText = styled.p`
  color: #1b263b; /* medium-dark blue/grey */
  margin-top: 16px;
  margin-bottom: 16px;
  line-height: 1.4;
  text-align: center;
`;

const StyledLink = styled(Link)`
  text-decoration: none;
`;

const PrimaryButton = styled(Button)`
  background-color: #1b3b6f; /* deep blue */
  color: #ffffff;
  &:hover {
    background-color: #162a4f; /* darker blue on hover */
  }
`;

const SecondaryButton = styled(Button)`
  border-color: #1b3b6f; /* deep blue border */
  color: #1b3b6f;
  &:hover {
    background-color: #dbe9fb; /* light blue hover */
  }
`;
